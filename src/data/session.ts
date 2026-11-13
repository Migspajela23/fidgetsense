import type { EpochLabel } from './classifier';
import { EPOCH_SECONDS, type Epoch } from './dataSource';

export type StressLabel = 'Relaxed' | 'Stressed';

/** A session's summary label. Mixed is an exact tie; Calibration only has no labelled epochs. */
export type SessionLabel = StressLabel | 'Mixed' | 'Calibration only';

/** Sessions shorter than this are discarded. */
export const MIN_SESSION_MS = 30_000;

/**
 * An epoch as kept in a session: the device's values, when the phone received them,
 * and the classifier's label.
 */
export type SessionEpoch = Epoch & { receivedAt: number; label: EpochLabel };

export type Session = {
  id: string;
  /** Random, for reports. Never the MAC address or the advertised name. */
  deviceLabel: string;
  startedAt: number;
  endedAt: number;
  endReason: 'user' | 'disconnected';
  epochs: SessionEpoch[];
};

export const clicksIn = (epoch: Epoch) => Math.round(epoch.meanCF * EPOCH_SECONDS);

export const totalClicks = (epochs: Epoch[]) =>
  epochs.reduce((sum, epoch) => sum + clicksIn(epoch), 0);

export const sessionDuration = (session: Session) => session.endedAt - session.startedAt;

/**
 * Mean inter-press interval across a session, in ms. Each epoch counts once per interval
 * it measured (presses − 1), and epochs without an IPI are skipped. Intervals that span
 * two epochs aren't measured by the device, so they're missing here too.
 * NaN when the session has no intervals at all.
 */
export function averageIPI(epochs: Epoch[]) {
  let intervals = 0;
  let weightedSum = 0;
  for (const epoch of epochs) {
    const epochIntervals = clicksIn(epoch) - 1;
    if (Number.isNaN(epoch.meanIPI_ms) || epochIntervals < 1) continue;
    intervals += epochIntervals;
    weightedSum += epoch.meanIPI_ms * epochIntervals;
  }
  return intervals === 0 ? NaN : weightedSum / intervals;
}

type LabelCounts = { relaxed: number; stressed: number };

function countLabels(epochs: SessionEpoch[]): LabelCounts {
  let relaxed = 0;
  let stressed = 0;
  for (const epoch of epochs) {
    if (epoch.label === 'Relaxed') relaxed += 1;
    if (epoch.label === 'Stressed') stressed += 1;
  }
  return { relaxed, stressed };
}

/** Relaxed or Stressed by majority of labelled epochs, Mixed on a tie, Calibration only if none. */
export function predominantLabel(epochs: SessionEpoch[]): SessionLabel {
  const { relaxed, stressed } = countLabels(epochs);
  if (relaxed === 0 && stressed === 0) return 'Calibration only';
  if (relaxed === stressed) return 'Mixed';
  return relaxed > stressed ? 'Relaxed' : 'Stressed';
}

/**
 * Share of labelled epochs that were Relaxed, from 0 to 1, pooled across the given sessions.
 * Calibrating epochs don't count. NaN when nothing is labelled.
 */
export function timeRelaxed(sessions: Session[]) {
  let relaxed = 0;
  let labelled = 0;
  for (const session of sessions) {
    const counts = countLabels(session.epochs);
    relaxed += counts.relaxed;
    labelled += counts.relaxed + counts.stressed;
  }
  return labelled === 0 ? NaN : relaxed / labelled;
}

const LABEL_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** A label like "Device K7QX", made up per session so reports can't identify the device. */
export function randomDeviceLabel(random: () => number = Math.random) {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += LABEL_CHARACTERS[Math.floor(random() * LABEL_CHARACTERS.length)];
  }
  return `Device ${suffix}`;
}
