// Screen Wake Lock (optional). Silently does nothing where unsupported or refused.
// Returns release(), which removes the listener and releases the lock (used on restart).
export function keepScreenAwake(nav = navigator, doc = document) {
  if (!nav.wakeLock) return () => {};
  let lock = null;
  let active = true;
  const acquire = async () => {
    try {
      lock = await nav.wakeLock.request('screen');
      if (!active) lock.release?.().catch?.(() => {});
    } catch {
      lock = null;
    }
  };
  const onVisible = () => {
    if (doc.visibilityState === 'visible' && (!lock || lock.released)) acquire();
  };
  doc.addEventListener('visibilitychange', onVisible);
  acquire();
  return () => {
    active = false;
    doc.removeEventListener('visibilitychange', onVisible);
    lock?.release?.().catch?.(() => {});
    lock = null;
  };
}
