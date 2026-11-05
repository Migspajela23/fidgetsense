import { renderRouter } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import { DataSourceContext } from '@/data/DataSourceContext';
import type { DataSource } from '@/data/dataSource';

/** Seam 1: renders the real app in src/app on top of the given data source. */
export function renderApp(source: DataSource) {
  function Wrapper({ children }: PropsWithChildren) {
    return <DataSourceContext value={source}>{children}</DataSourceContext>;
  }
  return renderRouter('./src/app', { wrapper: Wrapper });
}
