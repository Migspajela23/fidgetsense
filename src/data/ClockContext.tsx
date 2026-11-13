import { createContext } from 'react';

import { systemClock, type Clock } from './clock';

/** Defaults to the real clock. Tests provide a manual one. */
export const ClockContext = createContext<Clock>(systemClock);
