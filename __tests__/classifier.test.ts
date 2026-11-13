import type { Classification, Classifier } from '@/data/classifier';
import type { Epoch } from '@/data/dataSource';
import {
  BASELINE_EPOCHS,
  MIN_BASELINE_CF,
  provisionalClassifier,
  STRESSED_RATIO,
} from '@/data/provisionalClassifier';

const epoch = (meanCF: number, extra: Partial<Epoch> = {}): Epoch => ({
  epochSeq: 1,
  meanCF,
  meanIPI_ms: 1000 / meanCF,
  ipiSD_ms: 100,
  ipiCV: 0.1,
  ...extra,
});

const run = (classifier: Classifier, cfs: number[]) => {
  const session = classifier.startSession();
  return cfs.map((cf) => session.classify(epoch(cf)));
};

const repeat = (cf: number, times: number) => Array.from({ length: times }, () => cf);

/**
 * Seam 2: every Classifier must pass this, so the Random Forest can replace the
 * provisional rule without the app noticing.
 */
function classifierContract(name: string, make: () => Classifier) {
  describe(`${name} meets the Classifier contract`, () => {
    it('only ever returns Calibrating, Relaxed or Stressed', () => {
      const results = run(make(), [...repeat(1, 12), 0.4, 1, 2, 3, 0.2]);
      for (const result of results) {
        expect(['Calibrating', 'Relaxed', 'Stressed']).toContain(result.label);
      }
    });

    it('starts every session calibrating', () => {
      const [first] = run(make(), [1]);
      expect(first.label).toBe('Calibrating');
    });

    it('settles on Relaxed or Stressed once it has enough steady clicking', () => {
      const results = run(make(), repeat(1, 40));
      expect(results.at(-1)?.label).not.toBe('Calibrating');
    });

    it('copes with epochs that have no IPI', () => {
      const session = make().startSession();
      const quiet = epoch(0.2, { meanIPI_ms: NaN, ipiSD_ms: NaN, ipiCV: NaN });
      expect(() => session.classify(quiet)).not.toThrow();
    });

    it('keeps sessions independent', () => {
      const classifier = make();
      run(classifier, repeat(1, 20));
      const [first] = run(classifier, [1]);
      expect(first.label).toBe('Calibrating');
    });
  });
}

classifierContract('the provisional rule', () => provisionalClassifier);

describe('the provisional rule', () => {
  const labels = (results: Classification[]) => results.map((result) => result.label);

  it('calibrates for 60 s, counting the epochs left', () => {
    const results = run(provisionalClassifier, repeat(1, BASELINE_EPOCHS));
    expect(labels(results)).toEqual(repeat(1, BASELINE_EPOCHS).map(() => 'Calibrating'));
    expect(
      results.map((result) => (result.label === 'Calibrating' ? result.epochsLeft : -1)),
    ).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
  });

  it('marks 1.5× the baseline or more as Stressed', () => {
    const results = run(provisionalClassifier, [...repeat(1, 12), 1.49, STRESSED_RATIO, 2]);
    expect(labels(results.slice(12))).toEqual(['Relaxed', 'Stressed', 'Stressed']);
    expect(results[13]).toMatchObject({ ratio: 1.5, baselineCF: 1 });
  });

  it('keeps calibrating while the baseline is under 20 clicks/min', () => {
    const low = MIN_BASELINE_CF / 2;
    const results = run(provisionalClassifier, [...repeat(low, 12), 1, 1, 1, 1]);

    expect(results[11]).toMatchObject({ label: 'Calibrating', baselineTooLow: true });
    // The baseline is set as soon as the latest 12 epochs average 20 clicks/min: here after
    // three faster epochs, from 9 slow and 3 fast ones. It mixes both, so it sits just above
    // the minimum, and the next fast epoch reads as Stressed.
    expect(results[14]).toMatchObject({ label: 'Calibrating', baselineTooLow: false });
    const [next] = results.slice(15);
    expect(next.label).toBe('Stressed');
    expect(next.label !== 'Calibrating' && next.baselineCF).toBeCloseTo((9 * low + 3) / 12);
  });
});
