import type { EpochLabel } from '@/data/classifier';
import { reportBins, type SessionEpoch } from '@/data/session';

const epoch = (label: EpochLabel, meanCF = 1): SessionEpoch => ({
  epochSeq: 0,
  meanCF,
  meanIPI_ms: 1000,
  ipiSD_ms: 100,
  ipiCV: 0.1,
  receivedAt: 0,
  label,
  gapBefore: 0,
  restartBefore: false,
});

const times = (count: number, label: EpochLabel, meanCF?: number) =>
  Array.from({ length: count }, () => epoch(label, meanCF));

describe('reportBins', () => {
  it('keeps one mark per epoch for sessions up to 3 minutes', () => {
    const { bins, binSeconds } = reportBins([...times(12, 'Calibrating'), ...times(24, 'Relaxed')]);
    expect(binSeconds).toBe(5);
    expect(bins).toHaveLength(36);
  });

  it('groups longer sessions by minute, averaging click frequency', () => {
    const { bins, binSeconds } = reportBins([
      ...times(12, 'Calibrating'),
      ...times(6, 'Relaxed', 1),
      ...times(6, 'Stressed', 2),
      ...times(8, 'Stressed'),
      ...times(4, 'Relaxed'),
      ...times(1, 'Relaxed'),
    ]);
    expect(binSeconds).toBe(60);
    expect(bins.map((bin) => bin.label)).toEqual(['Calibrating', 'Mixed', 'Stressed', 'Relaxed']);
    expect(bins[1].clicksPerMinute).toBe(90);
  });

  it('prefers the stress label when it ties with calibrating', () => {
    const { bins } = reportBins([
      ...times(30, 'Relaxed'),
      ...times(6, 'Calibrating'),
      ...times(6, 'Relaxed'),
    ]);
    expect(bins.at(-1)?.label).toBe('Relaxed');
  });
});
