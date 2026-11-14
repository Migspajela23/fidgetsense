import { createContext } from 'react';

import type { DataSource } from './dataSource';
import { createDefaultDataSource } from './defaultDataSource';

/** The simulator, plus real Bluetooth on Android builds. Tests provide a scripted source. */
export const DataSourceContext = createContext<DataSource>(createDefaultDataSource());
