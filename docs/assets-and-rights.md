# Assets and rights

Status: inventory and recommendation only. The owner decides. No asset was changed or replaced by this document. The owner plans to replace everything at the end.

## How this inventory was made

- Every file in `public/assets` was listed with its size on disk.
- Each image was viewed (the animated GIF was viewed on its first frame only). Each MP3 was inspected with `ffprobe`.
- "First commit" comes from `git log --follow` on the file. The commit author is the account that added the file to the repository. It is not evidence that this person created the file.
- Nothing in the repository records where any asset was downloaded from, who made it, or under which license. Those fields are **unknown** unless stated otherwise.
- No visible watermark or signature was seen in any image at the viewed resolution. The audio files carry no author, title or license tags (only an encoder tag). Absence of a watermark does not show that a file is free to use.

## Summary

- Total: 27 files, about 29 MB.
- High risk: 3 brand images (Sagres, Beirão, Barca Velha), 3 long music tracks of unknown origin, 2 sound effects of unknown origin, and 2 stock-style photos/logos of unknown origin.
- Likely replaceable in one pass with CC0 or owned artwork. Nothing here is known to be cleared.

## Risk levels

| Level  | Meaning                                                                                        |
| ------ | ---------------------------------------------------------------------------------------------- |
| High   | Third-party trademark or product photo, or music/recording of unknown origin.                  |
| Medium | Looks like stock or AI-generated or marketplace artwork, with unknown license.                 |
| Low    | Simple generic shapes (key icons, rocks). Still unknown license, but easy to recreate or swap. |

## Audio

| File                            | Type | Size   | What it is (from metadata)                                                            | Author / license                               | First commit (author)                | Risk | Recommended action                                                                                   |
| ------------------------------- | ---- | ------ | ------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------ | ---- | ---------------------------------------------------------------------------------------------------- |
| `public/assets/audio/intro.mp3` | MP3  | 4.3 MB | Music track, 251.6 s, 48 kHz stereo, about 137 kbps. Encoder tag only. Title unknown. | Unknown / unknown. Possibly a commercial song. | 29670ad, 2023-12-06 (Miguel Martins) | High | Replace with CC0 or licensed music, or music the owner made or generated under terms that allow use. |
| `public/assets/audio/game.mp3`  | MP3  | 4.3 MB | Music track, 253.6 s, 48 kHz stereo, about 136 kbps. Encoder tag only. Title unknown. | Unknown / unknown                              | 29670ad, 2023-12-06 (Miguel Martins) | High | Same as above.                                                                                       |
| `public/assets/audio/end.mp3`   | MP3  | 3.5 MB | Music track, 225.4 s, 48 kHz stereo, about 125 kbps. Encoder tag only. Title unknown. | Unknown / unknown                              | 29670ad, 2023-12-06 (Miguel Martins) | High | Same as above.                                                                                       |
| `public/assets/audio/ouch.mp3`  | MP3  | 12 KB  | Sound effect, 0.70 s, 44.1 kHz stereo. No tags. Source unknown.                       | Unknown / unknown                              | 29670ad, 2023-12-06 (Miguel Martins) | High | Replace with a CC0 sound effect, or record one.                                                      |
| `public/assets/audio/yummy.mp3` | MP3  | 12 KB  | Sound effect, 0.75 s, 44.1 kHz stereo. Tags `TYER=0`, `track=1` only. Source unknown. | Unknown / unknown                              | 29670ad, 2023-12-06 (Miguel Martins) | High | Replace with a CC0 sound effect, or record one.                                                      |

The three tracks are 3 to 4 minutes long and about 12 MB combined. Length and encoder suggest they were taken from a finished song or soundtrack, but that is not confirmed.

## Images

| File                                  | Type | Size   | Dimensions | What it shows                                                                              | Author / license                                                                                                                   | First commit (author)                | Risk   | Recommended action                                                                                   |
| ------------------------------------- | ---- | ------ | ---------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------- |
| `public/assets/images/sagres.png`     | PNG  | 433 KB | 868x930    | Photo of a Sagres Cerveja bottle with the Sagres label. Transparent background.            | Brand owner: Sociedade Central de Cervejas (the Heineken group). Photographer unknown. Not licensed for this use.                  | cea0d82, 2023-12-01 (Miguel Martins) | High   | Replace with a generic original bottle/drink sprite, or get written permission from the brand owner. |
| `public/assets/images/beirao.png`     | PNG  | 117 KB | 560x600    | Photo of a Licor Beirão bottle with the Beirão label.                                      | Brand owner: Beirão (Sogrape Distribuição, not verified). Photographer unknown. Not licensed for this use.                         | 29670ad, 2023-12-06 (Miguel Martins) | High   | Same as above.                                                                                       |
| `public/assets/images/barcavelha.png` | PNG  | 804 KB | 1398x1498  | Photo of a Barca Velha (Casa Ferreirinha, Douro) wine bottle with label.                   | Brand owner: Casa Ferreirinha (Sogrape, not verified). Photographer unknown. Not licensed for this use.                            | 29670ad, 2023-12-06 (Miguel Martins) | High   | Same as above.                                                                                       |
| `public/assets/images/mtb-logo.png`   | PNG  | 1.7 MB | 1920x1920  | Badge logo "Mountain Bike Downhill" with a blue bike on a dark background.                 | Unknown / unknown. Looks like a stock or generated logo.                                                                           | cea0d82, 2023-12-01 (Miguel Martins) | Medium | Replace with an original logo, or find the source and confirm the license.                           |
| `public/assets/images/game-logo.png`  | PNG  | 222 KB | 517x507    | Pink "Gravity Game" triangle logo with a helmeted rider and a city silhouette.             | Unknown. May be the owner's own or a stock/generated logo. Not confirmed.                                                          | cea0d82, 2023-12-01 (Miguel Martins) | Medium | Ask the owner. If it is not original, recreate it. If it is original, keep and credit.               |
| `public/assets/images/game-end.png`   | PNG  | 1.2 MB | 1005x695   | Photo of a mountain bike rear wheel and a rider's leg on a dirt trail.                     | Unknown photographer / unknown. Looks like a stock photo.                                                                          | c2113b2, 2023-12-06 (Miguel Martins) | Medium | Replace with an owned photo or a CC0 photo (for example Unsplash or Pexels, check each license).     |
| `public/assets/images/biker.png`      | PNG  | 235 KB | 408x435    | Cut-out of a rider in a purple jacket and blue helmet on a red mountain bike.              | Unknown / unknown. Looks like a cut-out photo of a real rider.                                                                     | cea0d82, 2023-12-01 (Miguel Martins) | Medium | Replace with an original sprite. Also check for rights of the person pictured.                       |
| `public/assets/images/apple.png`      | PNG  | 582 KB | 600x640    | Cut-out photo of a red apple with water drops.                                             | Unknown / unknown. Looks like a stock photo.                                                                                       | ed8f643, 2023-12-05 (Miguel Martins) | Medium | Replace with a CC0 sprite.                                                                           |
| `public/assets/images/avocado.png`    | PNG  | 715 KB | 1000x1067  | Cut-out render of a halved avocado.                                                        | Unknown / unknown. Possibly AI-generated or stock.                                                                                 | ed8f643, 2023-12-05 (Miguel Martins) | Medium | Replace with a CC0 sprite.                                                                           |
| `public/assets/images/whey.png`       | PNG  | 590 KB | 1000x1067  | 3D render of a black supplement tub with grey stripes. No brand text visible.              | Unknown / unknown. Possibly AI-generated or stock.                                                                                 | ed8f643, 2023-12-05 (Miguel Martins) | Medium | Replace with a CC0 sprite.                                                                           |
| `public/assets/images/mountain.gif`   | GIF  | 5.3 MB | 384x216    | Pixel-art mountains and pine forest background, animated (the decoder reports 384 frames). | Unknown / unknown. Pixel-art parallax backgrounds of this style are common on asset marketplaces, so a license is likely required. | cea0d82, 2023-12-01 (Miguel Martins) | Medium | Find the source. If none, replace with a CC0 background (see sources).                               |
| `public/assets/images/dry-grass.png`  | PNG  | 3.6 MB | 23117x1647 | Very wide strip of yellow-brown vector-style grass, used as a scrolling floor.             | Unknown / unknown. Looks like a vector clip-art asset.                                                                             | cea0d82, 2023-12-01 (Miguel Martins) | Medium | Replace with a CC0 tile that repeats. Also much smaller than today's file.                           |
| `public/assets/images/rock1.png`      | PNG  | 23 KB  | 199x122    | Cartoon grey rock pile, transparent background.                                            | Unknown / unknown. Looks like a clip-art or generated asset.                                                                       | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Replace with a CC0 rock sprite (Kenney or OpenGameArt).                                              |
| `public/assets/images/rock2.png`      | PNG  | 28 KB  | 177x141    | Cartoon grey rock pile.                                                                    | Same as rock1                                                                                                                      | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Same as rock1.                                                                                       |
| `public/assets/images/rock3.png`      | PNG  | 34 KB  | 223x134    | Cartoon grey rock pile.                                                                    | Same as rock1                                                                                                                      | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Same as rock1.                                                                                       |
| `public/assets/images/rock4.png`      | PNG  | 27 KB  | 184x110    | Cartoon grey rock pile.                                                                    | Same as rock1                                                                                                                      | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Same as rock1.                                                                                       |
| `public/assets/images/rock5.png`      | PNG  | 29 KB  | 184x139    | Cartoon grey rock pile.                                                                    | Same as rock1                                                                                                                      | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Same as rock1.                                                                                       |
| `public/assets/images/rock6.png`      | PNG  | 28 KB  | 203x149    | Cartoon grey rock pile.                                                                    | Same as rock1                                                                                                                      | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Same as rock1.                                                                                       |
| `public/assets/images/arrow-keys.png` | PNG  | 88 KB  | 1250x847   | Three small dark rounded key icons with white arrows (left, up, right), grouped.           | Unknown / unknown. Generic icon style.                                                                                             | cea0d82, 2023-12-01 (Miguel Martins) | Low    | Redraw (simple shapes) or use Kenney input prompts (CC0).                                            |
| `public/assets/images/left-key.png`   | PNG  | 26 KB  | 409x420    | Dark rounded key icon with a white left arrow.                                             | Unknown / unknown                                                                                                                  | c2113b2, 2023-12-06 (Miguel Martins) | Low    | Same as arrow-keys.                                                                                  |
| `public/assets/images/right-key.png`  | PNG  | 27 KB  | 409x417    | Dark rounded key icon with a white right arrow.                                            | Unknown / unknown                                                                                                                  | c2113b2, 2023-12-06 (Miguel Martins) | Low    | Same as arrow-keys.                                                                                  |
| `public/assets/images/up-key.png`     | PNG  | 26 KB  | 410x411    | Dark rounded key icon with a white up arrow.                                               | Unknown / unknown                                                                                                                  | c2113b2, 2023-12-06 (Miguel Martins) | Low    | Same as arrow-keys.                                                                                  |

Notes on history:

- All files were first added in 2023-12 by the commit author "Miguel Martins". The 2026-12 commit by `chuinga` (268775e) only moved the files into `public/assets`.
- Whether "Miguel Martins" and `chuinga` are the same person is not stated in the history. Treat both as the repository owner's accounts only if the owner confirms.
- The history says who committed each file. It does not say who made it.
- Brand owner names above are from general knowledge of the products and are not verified against trademark registers.

## Candidate sources for replacements

Check the license of each individual item before use. Keep a record of the URL, author and license for every item you take.

- Kenney (kenney.nl): CC0 sprites, UI and input prompts, and sound effects.
- OpenGameArt (opengameart.org): filter by license CC0. Many items are CC-BY or GPL, which need credit or have conditions.
- Freesound (freesound.org): filter by license "Creative Commons 0" for sound effects.
- Pixabay, Unsplash and Pexels: photos and some music. Their own licenses allow free use, but they are not CC0 and they restrict some uses. Read them.
- itch.io: free asset packs. Per-pack licenses vary.
- Incompetech, Free Music Archive: music. Filter by CC0 or CC-BY and keep credits.
- Original or generated artwork and music the owner owns. For AI-generated work, check the tool's terms for commercial use and keep the prompts and receipts.
- A generic bottle, rock, apple, avocado and tub can be redrawn as simple original sprites. That also avoids the three brand marks.

## Code license recommendation

Recommendation (the owner has not chosen yet):

- License the code under MIT.
- State that the assets are excluded from the code license. Mark everything in `public/assets` as "all rights reserved / third-party" until each file is cleared or replaced. A note in the README or a `public/assets/NOTICE` file can say this when the owner decides.
- When the owner decides, add a `LICENSE` file with the MIT text and the correct copyright holder and year.

Not done on purpose:

- No `LICENSE` file was added.
- The README "License" section was left as it was (it keeps its `TODO`).

## Asset replacement checklist

For each asset:

- [ ] Pick a replacement and record its source URL, author and license in the table below.
- [ ] Confirm the license allows use in a public web game (commercial use if relevant, and whether credit is required).
- [ ] Keep dimensions, transparency and file name (or update every reference in the code).
- [ ] Compress the new file (see Stream B section below).
- [ ] Remove the old file from `public/assets`.
- [ ] Add credits to the README or a credits page when the license requires them.
- [ ] Test the game: images and audio load, no 404s, no console errors, sounds start after a user click.

Group order suggested by risk:

- [ ] `sagres.png`, `beirao.png`, `barcavelha.png`
- [ ] `intro.mp3`, `game.mp3`, `end.mp3`, `ouch.mp3`, `yummy.mp3`
- [ ] `biker.png`, `game-end.png`, `apple.png`, `avocado.png`, `whey.png`
- [ ] `mtb-logo.png`, `game-logo.png`, `mountain.gif`, `dry-grass.png`
- [ ] `rock1.png` to `rock6.png`
- [ ] `arrow-keys.png`, `left-key.png`, `right-key.png`, `up-key.png`
- [ ] Remove any leftover old copies from git history if needed (the files stay in history; ask before rewriting history).
- [ ] Add the code license and the asset notice (owner decision).

Replacement record (fill in as each asset is replaced):

| Old file | New file | Source URL | Author | License | Credit required |
| -------- | -------- | ---------- | ------ | ------- | --------------- |
|          |          |            |        |         |                 |

## Compression results (Stream B)

Stream B appends the before and after sizes here.
