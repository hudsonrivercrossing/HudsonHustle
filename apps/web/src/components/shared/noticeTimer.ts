/** How long a notice stays: four seconds, and longer for a long sentence, so it can be read. */
export function noticeLifetimeMs(message: string): number {
  return Math.min(9000, 4000 + Math.max(0, message.length - 40) * 60);
}

/**
 * Runs `done` once `ms` have passed with the page in view. A notice that times out while its
 * player is on another tab waits for them to come back, then stays a moment longer.
 * Returns a function that cancels it.
 */
export function afterSeen(ms: number, done: () => void): () => void {
  let timeout = window.setTimeout(finish, ms);
  function finish() {
    if (!document.hidden) {
      done();
      return;
    }
    document.addEventListener("visibilitychange", onVisible);
  }
  function onVisible() {
    if (document.hidden) return;
    document.removeEventListener("visibilitychange", onVisible);
    timeout = window.setTimeout(done, 2000);
  }
  return () => {
    window.clearTimeout(timeout);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
