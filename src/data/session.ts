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
export type SessionEpoch = Epoch & {
  receivedAt: number;
  label: EpochLabel;
  /** Readings missed just before this one: epoch_seq jumped forward by more than 1. */
  gapBefore: number;
  /** epoch_seq went backwards just before this one: the device restarted. Not a gap. */
  restartBefore: boolean;
};

/** How this epoch's epoch_seq follows the previous one in the same session. */
export function sequenceChange(previousSeq: number | null, epochSeq: number) {
  if (previousSeq === null) return { gapBefore: 0, restartBefore: false };
  if (epochSeq <= previousSeq) return { gapBefore: 0, restartBefore: true };
  return { gapBefore: epochSeq - previousSeq - 1, restartBefore: false };
}

export const missedEpochs = (epochs: SessionEpoch[]) =>
  epochs.reduce((sum, epoch) => sum + epoch.gapBefore, 0);

export const deviceRestarts = (epochs: SessionEpoch[]) =>
  epochs.filter((epoch) => epoch.restartBefore).length;

export type Session = {
  id: string;
  /** Random, for reports. Never the MAC address or the advertised name. */
  deviceLabel: string;
  startedAt: number;
  endedAt: number;
  endReason: 'user' | 'disconnected';
  epochs: SessionEpoch[];
  /** Clicks per second set by calibration; null if the session ended while calibrating. */
  baselineCF: number | null;
};

/** One mark on a report chart: a run of epochs summarised. */
export type ReportBin = {
  label: EpochLabel | 'Mixed';
  clicksPerMinute: number;
};

/** Sessions up to 3 minutes show one mark per 5 s epoch; longer ones one per minute. */
const PER_EPOCH_LIMIT = 36;
const EPOCHS_PER_MINUTE = 60 / EPOCH_SECONDS;

/**
 * Groups a session's epochs into chart marks. Each mark takes its most common label;
 * a tie between Relaxed and Stressed is Mixed, and a tie with Calibrating goes to the
 * stress label.
 */
export function reportBins(epochs: SessionEpoch[]): { bins: ReportBin[]; binSeconds: number } {
  const size = epochs.length <= PER_EPOCH_LIMIT ? 1 : EPOCHS_PER_MINUTE;
  const bins: ReportBin[] = [];
  for (let start = 0; start < epochs.length; start += size) {
    const group = epochs.slice(start, start + size);
    const counts = { Calibrating: 0, Relaxed: 0, Stressed: 0 };
    for (const epoch of group) counts[epoch.label] += 1;
    const top = Math.max(counts.Relaxed, counts.Stressed);
    let label: ReportBin['label'];
    if (top === 0 || counts.Calibrating > top) label = 'Calibrating';
    else if (counts.Relaxed === counts.Stressed) label = 'Mixed';
    else label = counts.Relaxed > counts.Stressed ? 'Relaxed' : 'Stressed';
    const meanCF = group.reduce((sum, epoch) => sum + epoch.meanCF, 0) / group.length;
    bins.push({ label, clicksPerMinute: Math.round(meanCF * 60) });
  }
  return { bins, binSeconds: size * EPOCH_SECONDS };
}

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
