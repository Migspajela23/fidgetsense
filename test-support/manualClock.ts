import type { Clock } from '@/data/clock';

type Timer = { intervalMs: number; nextAt: number; fn: () => void };

/** A clock that only moves when a test calls `advance`. */
export function createManualClock() {
  let now = 0;
  const timers = new Set<Timer>();

  const clock: Clock & { advance(ms: number): void } = {
    every(intervalMs, fn) {
      const timer = { intervalMs, nextAt: now + intervalMs, fn };
      timers.add(timer);
      return () => timers.delete(timer);
    },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers]
          .filter((timer) => timer.nextAt <= end)
          .sort((a, b) => a.nextAt - b.nextAt)[0];
        if (!due) break;
        now = due.nextAt;
        due.nextAt += due.intervalMs;
        due.fn();
      }
      now = end;
    },
  };
  return clock;
}
