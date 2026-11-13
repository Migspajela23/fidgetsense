import type { Epoch } from './dataSource';

/** The result for one epoch. */
export type Classification =
  | {
      label: 'Calibrating';
      /** Baseline epochs still needed; 0 once there are enough but the baseline is too low. */
      epochsLeft: number;
      /** True when 60 s have passed but there wasn't enough clicking to set a baseline. */
      baselineTooLow: boolean;
    }
  | {
      label: 'Relaxed' | 'Stressed';
      /** Clicks per second during calibration. */
      baselineCF: number;
      /** This epoch's CF divided by the baseline. */
      ratio: number;
    };

export type EpochLabel = Classification['label'];

/** Classifies one session's epochs, in order. Holds that session's state. */
export interface SessionClassifier {
  classify(epoch: Epoch): Classification;
}

/**
 * Turns epochs into stress labels. The provisional 1.5× rule implements this now;
 * the trained Random Forest replaces it in Step 2. Both must pass the contract tests
 * in __tests__/classifier.test.ts.
 */
export interface Classifier {
  startSession(): SessionClassifier;
}
