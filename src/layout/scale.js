// Fixed-size stage that the game is laid out in (px). Gameplay coordinates are
// authored for this size, so smaller screens scale the whole stage instead.
// Height is the stage height plus its 20px top and bottom padding.
export const STAGE_WIDTH = 900;
export const STAGE_HEIGHT = 840;

// Scale factor that fits the stage inside the viewport. Never enlarges (max 1).
export function computeStageScale(viewportWidth, viewportHeight) {
  if (!(viewportWidth > 0) || !(viewportHeight > 0)) return 1;
  return Math.min(1, viewportWidth / STAGE_WIDTH, viewportHeight / STAGE_HEIGHT);
}

export function setupStageScale(win = window) {
  const root = win.document.documentElement;
  const apply = () => {
    const scale = computeStageScale(win.innerWidth, win.innerHeight);
    root.style.setProperty('--stage-scale', String(scale));
  };
  win.addEventListener('resize', apply);
  win.addEventListener('orientationchange', apply);
  apply();
}
