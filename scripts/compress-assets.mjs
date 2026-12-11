// Builds the shipped assets in public/assets from the originals in assets-src.
//
//   npm run assets:compress
//
// Needs: `sharp` (devDependency) and `ffmpeg` on PATH (with libmp3lame, libvpx-vp9 and libx264).
// Not run in CI or in the build: the compressed files are committed, so `npm run build` needs
// neither tool. Run it again after you add or replace a file in assets-src/, then commit the output.
//
// Rules (see docs/decisions.md and docs/assets-and-rights.md):
//   images  resized to the size they are displayed at, doubled for retina screens (the stage never
//           scales above 1, see src/layout/scale.js), then encoded as lossy WebP with a lossless alpha channel.
//   video   mountain.gif becomes a muted looping WebM (VP9) with an MP4 (H.264) fallback.
//   audio   MP3, mono, constant bitrate 64 kbps (music and effects).
//
// Files not listed in IMAGES or AUDIO are reported and skipped, so a new asset is never silently dropped.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets-src');
const out = path.join(root, 'public', 'assets');

// Display sizes in CSS px come from src/config.js (sprites) and src/styles/style.css (page images).
// `width`/`height` are the output size in device px (2x CSS). `fit: 'fill'` reproduces the stretch
// the game applies when it forces a width and height on the <img>. Without a height the aspect is kept.
const SPRITE = { fit: 'fill', quality: 95 };
const ROCK = { ...SPRITE, width: 176, height: 120 }; // OBSTACLE_SIZE 88x60
const BONUS = { ...SPRITE, width: 112, height: 120 }; // BONUS_SIZE 56x60
const IMAGES = {
  'biker.png': { ...SPRITE, width: 240, height: 256 }, // RIDER_SIZE 120x128
  'rock1.png': ROCK,
  'rock2.png': ROCK,
  'rock3.png': ROCK,
  'rock4.png': ROCK,
  'rock5.png': ROCK,
  'rock6.png': ROCK,
  'apple.png': BONUS,
  'avocado.png': BONUS,
  'whey.png': BONUS,
  'beirao.png': BONUS,
  'barcavelha.png': BONUS,
  'sagres.png': BONUS,
  'mtb-logo.png': { width: 580, quality: 90 }, // .mtb-logo-img max-width 290
  'arrow-keys.png': { width: 200, quality: 90 }, // .arrows-img max-width 100
  'left-key.png': { width: 200, quality: 90 }, // not used by the page today
  'right-key.png': { width: 200, quality: 90 },
  'up-key.png': { width: 200, quality: 90 },
  'game-logo.png': { quality: 90 }, // max-width 600 but the source is 517: never upscale
  'game-end.png': { quality: 90 }, // 99% of the page width: keep the source size
  'dry-grass.png': { width: 1824, height: 130, fit: 'fill', quality: 90 }, // 912x65 CSS px (background-size: cover)
};

const MUSIC = ['-ac', '1', '-b:a', '64k'];
const EFFECT = ['-ac', '1', '-b:a', '64k'];
const AUDIO = {
  'game.mp3': MUSIC,
  'intro.mp3': MUSIC,
  'end.mp3': MUSIC,
  'ouch.mp3': EFFECT,
  'yummy.mp3': EFFECT,
};

function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-nostdin', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
}

const kb = (file) => `${(statSync(file).size / 1024).toFixed(0)} KB`;
const ensure = (dir) => mkdirSync(dir, { recursive: true });

async function images() {
  const dir = path.join(src, 'images');
  ensure(path.join(out, 'images'));
  for (const name of readdirSync(dir)) {
    const input = path.join(dir, name);
    const spec = IMAGES[name];
    if (name === 'mountain.gif') continue; // handled by video()
    if (!spec) {
      console.warn(`skip ${name}: no entry in IMAGES`);
      continue;
    }
    const output = path.join(out, 'images', name.replace(/\.png$/, '.webp'));
    const { width, height, fit, quality } = spec;
    let img = sharp(input, { limitInputPixels: false });
    if (width) img = img.resize({ width, height, fit: fit ?? 'inside', withoutEnlargement: true });
    await img.webp({ quality, alphaQuality: 100, effort: 6 }).toFile(output);
    console.log(`${name}  ${kb(input)} -> ${path.basename(output)}  ${kb(output)}`);
  }
}

function video() {
  const input = path.join(src, 'images', 'mountain.gif');
  if (!existsSync(input)) return;
  const base = path.join(out, 'images', 'mountain');
  // The GIF is 384x216 at 20 fps (50 ms per frame), 384 frames, looping. Keep the geometry and timing.
  ffmpeg([
    '-i',
    input,
    '-an',
    '-c:v',
    'libvpx-vp9',
    '-crf',
    '16',
    '-b:v',
    '0',
    '-pix_fmt',
    'yuv420p',
    '-row-mt',
    '1',
    `${base}.webm`,
  ]);
  ffmpeg([
    '-i',
    input,
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '12',
    '-preset',
    'veryslow',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    `${base}.mp4`,
  ]);
  console.log(
    `mountain.gif  ${kb(input)} -> mountain.webm  ${kb(`${base}.webm`)}, mountain.mp4  ${kb(`${base}.mp4`)}`,
  );
}

function audio() {
  const dir = path.join(src, 'audio');
  ensure(path.join(out, 'audio'));
  for (const name of readdirSync(dir)) {
    const args = AUDIO[name];
    if (!args) {
      console.warn(`skip ${name}: no entry in AUDIO`);
      continue;
    }
    const input = path.join(dir, name);
    const output = path.join(out, 'audio', name);
    ffmpeg(['-i', input, '-vn', '-map_metadata', '-1', '-c:a', 'libmp3lame', ...args, output]);
    console.log(`${name}  ${kb(input)} -> ${kb(output)}`);
  }
}

await images();
video();
audio();
