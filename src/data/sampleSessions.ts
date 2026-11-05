/**
 * Made-up data for the Log and Export screens, shown with a "Sample data" tag.
 * Delete this file when real sessions arrive in ticket 3.
 */
export type StressLabel = 'Relaxed' | 'Stressed';

export type SampleSession = {
  id: string;
  date: string;
  start: string;
  durationMinutes: number;
  totalClicks: number;
  relaxedPercent: number;
};

export type SampleMinute = {
  label: StressLabel | 'Calibrating';
  clicksPerMinute: number;
};

export const sampleSessions: SampleSession[] = [
  { id: 'S-0006', date: 'Nov 5, 2026', start: '2:30 PM', durationMinutes: 12, totalClicks: 1100, relaxedPercent: 36 },
  { id: 'S-0005', date: 'Nov 5, 2026', start: '10:15 AM', durationMinutes: 8, totalClicks: 520, relaxedPercent: 81 },
  { id: 'S-0004', date: 'Nov 4, 2026', start: '4:45 PM', durationMinutes: 15, totalClicks: 1455, relaxedPercent: 35 },
  { id: 'S-0003', date: 'Nov 4, 2026', start: '11:20 AM', durationMinutes: 6, totalClicks: 372, relaxedPercent: 90 },
  { id: 'S-0002', date: 'Nov 3, 2026', start: '3:05 PM', durationMinutes: 20, totalClicks: 1500, relaxedPercent: 64 },
  { id: 'S-0001', date: 'Nov 2, 2026', start: '9:40 AM', durationMinutes: 10, totalClicks: 640, relaxedPercent: 88 },
];

/** Baseline is 64 clicks/min, so the 1.5× rule marks 96 or more as Stressed. */
export const sampleBaseline = 64;
export const sampleThreshold = sampleBaseline * 1.5;

export const sampleReport = {
  session: sampleSessions[0],
  deviceLabel: 'Device K7QX',
  minutes: [
    { label: 'Calibrating', clicksPerMinute: 64 },
    { label: 'Relaxed', clicksPerMinute: 66 },
    { label: 'Relaxed', clicksPerMinute: 68 },
    { label: 'Stressed', clicksPerMinute: 104 },
    { label: 'Stressed', clicksPerMinute: 112 },
    { label: 'Stressed', clicksPerMinute: 118 },
    { label: 'Stressed', clicksPerMinute: 110 },
    { label: 'Stressed', clicksPerMinute: 108 },
    { label: 'Relaxed', clicksPerMinute: 72 },
    { label: 'Relaxed', clicksPerMinute: 70 },
    { label: 'Stressed', clicksPerMinute: 106 },
    { label: 'Stressed', clicksPerMinute: 102 },
  ] satisfies SampleMinute[],
};

export const predominantLabel = (session: SampleSession): StressLabel =>
  session.relaxedPercent >= 50 ? 'Relaxed' : 'Stressed';

export const averageIPISeconds = (session: SampleSession) =>
  (session.durationMinutes * 60) / session.totalClicks;

export function percentTimeRelaxed(sessions: SampleSession[]) {
  const minutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const relaxedMinutes = sessions.reduce(
    (sum, session) => sum + (session.durationMinutes * session.relaxedPercent) / 100,
    0,
  );
  return Math.round((relaxedMinutes / minutes) * 100);
}
