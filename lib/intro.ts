/**
 * Tiny store coordinating the page intro. The preloader marks it done; the
 * hero waits on it before playing its entrance, so the two never overlap.
 *
 * Shaped for useSyncExternalStore: subscribe/getSnapshot/getServerSnapshot.
 */

let done = false;
const listeners = new Set<() => void>();

export function markIntroDone() {
  if (done) return;
  done = true;
  listeners.forEach((l) => l());
}

export function subscribeIntro(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getIntroSnapshot() {
  return done;
}

/** Server always renders the pre-intro state. */
export function getIntroServerSnapshot() {
  return false;
}
