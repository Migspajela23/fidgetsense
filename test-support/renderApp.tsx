import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import { DataSourceContext } from '@/data/DataSourceContext';
import type { DataSource } from '@/data/dataSource';

/** Seam 1: renders the real app in src/app on top of the given data source. */
export function renderAppAtLaunch(source: DataSource) {
  function Wrapper({ children }: PropsWithChildren) {
    return <DataSourceContext value={source}>{children}</DataSourceContext>;
  }
  return renderRouter('./src/app', { wrapper: Wrapper });
}

export const acceptDisclaimer = async () =>
  fireEvent.press(await screen.findByRole('button', { name: 'I understand & accept' }));

/** Renders the app and gets past the launch notice. */
export async function renderApp(source: DataSource) {
  const result = await renderAppAtLaunch(source);
  await acceptDisclaimer();
  return result;
}
