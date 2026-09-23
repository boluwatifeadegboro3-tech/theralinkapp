/**
 * Live-update (realtime) helpers.
 *
 * Supabase returns the *same* channel object when you ask for a topic that is
 * already open. If a second copy of a component mounts (StrictMode, a badge
 * rendered in both the sidebar and the bottom bar, a fast re-navigation), the
 * second one would attach listeners to an already-subscribed channel, which
 * throws "cannot add `postgres_changes` callbacks ... after `subscribe()`" and
 * crashes the screen.
 *
 * Giving every mount its own topic suffix keeps the channels separate.
 */
let counter = 0;

export function channelId(): string {
  counter += 1;
  return `${counter}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Subscribe without ever letting a realtime failure crash the UI.
 * Data already loaded stays on screen; live updates simply stop.
 */
export function safeSubscribe<T extends { subscribe: (...args: never[]) => unknown }>(channel: T): T {
  try {
    (channel as { subscribe: () => unknown }).subscribe();
  } catch (err) {
    console.warn('[realtime] subscribe failed; continuing without live updates', err);
  }
  return channel;
}
