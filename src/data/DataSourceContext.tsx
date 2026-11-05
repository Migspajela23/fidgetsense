import { createContext } from 'react';

import { systemClock } from './clock';
import type { DataSource } from './dataSource';
import { createSimulatedDevice } from './simulatedDevice';

/** Defaults to the simulator. Tests provide a scripted source instead. */
export const DataSourceContext = createContext<DataSource>(createSimulatedDevice(systemClock));
