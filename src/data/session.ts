import { EPOCH_SECONDS, type Epoch } from './dataSource';

export type StressLabel = 'Relaxed' | 'Stressed';

/** Sessions shorter than this are discarded. */
export const MIN_SESSION_MS = 30_000;

/** An epoch as kept in a session: the device's values plus when the phone received them. */
export type SessionEpoch = Epoch & { receivedAt: number };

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

const LABEL_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** A label like "Device K7QX", made up per session so reports can't identify the device. */
export function randomDeviceLabel(random: () => number = Math.random) {
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += LABEL_CHARACTERS[Math.floor(random() * LABEL_CHARACTERS.length)];
  }
  return `Device ${suffix}`;
}
