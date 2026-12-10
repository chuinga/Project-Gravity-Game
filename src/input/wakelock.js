// Screen Wake Lock (optional). Silently does nothing where unsupported or refused.
export function keepScreenAwake(nav = navigator, doc = document) {
  if (!nav.wakeLock) return;
  let lock = null;
  const acquire = async () => {
    try {
      lock = await nav.wakeLock.request('screen');
    } catch {
      lock = null;
    }
  };
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'visible' && (!lock || lock.released)) acquire();
  });
  acquire();
}
