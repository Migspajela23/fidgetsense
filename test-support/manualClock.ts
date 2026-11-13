import type { Clock } from '@/data/clock';

type Timer = { intervalMs: number; nextAt: number; fn: () => void };

/** 12 Nov 2026, 06:00 UTC: any fixed time works, it just isn't 1970. */
const DEFAULT_START = Date.UTC(2026, 10, 12, 6, 0);

/** A clock that only moves when a test calls `advance`. */
export function createManualClock(start = DEFAULT_START) {
  let now = start;
  const timers = new Set<Timer>();

  const clock: Clock & { advance(ms: number): void } = {
    now: () => now,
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
