import { createContext } from 'react';

import type { Classifier } from './classifier';
import { provisionalClassifier } from './provisionalClassifier';

/** Defaults to the provisional 1.5× rule. The Random Forest replaces it in Step 2. */
export const ClassifierContext = createContext<Classifier>(provisionalClassifier);
