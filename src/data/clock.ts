/** The only source of time for the simulator, so tests can control it. */
export interface Clock {
  /** Calls `fn` every `intervalMs` until the returned function is called. */
  every(intervalMs: number, fn: () => void): () => void;
}

export const systemClock: Clock = {
  every(intervalMs, fn) {
    const id = setInterval(fn, intervalMs);
    return () => clearInterval(id);
  },
};
