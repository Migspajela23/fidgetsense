/**
 * Made-up data for the Export screen, shown with a "Sample data" tag.
 * Delete this file when the report is built from a real session in ticket 6.
 */
import type { StressLabel } from './session';

export type SampleMinute = {
  label: StressLabel | 'Calibrating';
  clicksPerMinute: number;
};

/** Baseline is 64 clicks/min, so the 1.5× rule marks 96 or more as Stressed. */
export const sampleBaseline = 64;
export const sampleThreshold = sampleBaseline * 1.5;

export const sampleReport = {
  session: {
    id: 'S-0006',
    date: 'Nov 5, 2026',
    start: '2:30 PM',
    durationMinutes: 12,
    relaxedPercent: 36,
  },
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

export const samplePredominantLabel: StressLabel =
  sampleReport.session.relaxedPercent > 50 ? 'Relaxed' : 'Stressed';
