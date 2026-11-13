import type { Classifier } from './classifier';

/** 12 epochs of 5 s: the first 60 s of a session set the baseline. */
export const BASELINE_EPOCHS = 12;
/** 20 clicks/min. Below this, calibration continues. */
export const MIN_BASELINE_CF = 20 / 60;
/** An epoch at this multiple of the baseline CF or more is Stressed. Arbitrary, hence provisional. */
export const STRESSED_RATIO = 1.5;

/** The placeholder rule used until the trained model exists. See SCHEMA.md. */
export const provisionalClassifier: Classifier = {
  startSession() {
    const calibration: number[] = [];
    let baselineCF: number | null = null;

    return {
      classify(epoch) {
        if (baselineCF === null) {
          calibration.push(epoch.meanCF);
          const latest = calibration.slice(-BASELINE_EPOCHS);
          const epochsLeft = Math.max(0, BASELINE_EPOCHS - calibration.length);
          if (epochsLeft === 0) {
            const mean = latest.reduce((sum, cf) => sum + cf, 0) / latest.length;
            if (mean >= MIN_BASELINE_CF) baselineCF = mean;
          }
          return {
            label: 'Calibrating',
            epochsLeft,
            baselineTooLow: epochsLeft === 0 && baselineCF === null,
          };
        }

        const ratio = epoch.meanCF / baselineCF;
        return {
          label: ratio >= STRESSED_RATIO ? 'Stressed' : 'Relaxed',
          baselineCF,
          ratio,
        };
      },
    };
  },
};
