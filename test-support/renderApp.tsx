import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { PropsWithChildren } from 'react';

import { ClockContext } from '@/data/ClockContext';
import type { Clock } from '@/data/clock';
import { DataSourceContext } from '@/data/DataSourceContext';
import type { DataSource } from '@/data/dataSource';

import { createManualClock } from './manualClock';

/**
 * Seam 1: renders the real app in src/app on top of the given data source and clock.
 * The clock defaults to a manual one, so time only moves when a test moves it.
 */
export function renderAppAtLaunch(source: DataSource, clock: Clock = createManualClock()) {
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <ClockContext value={clock}>
        <DataSourceContext value={source}>{children}</DataSourceContext>
      </ClockContext>
    );
  }
  return renderRouter('./src/app', { wrapper: Wrapper });
}

export const acceptDisclaimer = async () =>
  fireEvent.press(await screen.findByRole('button', { name: 'I understand & accept' }));

/** Renders the app and gets past the launch notice. */
export async function renderApp(source: DataSource, clock?: Clock) {
  const result = await renderAppAtLaunch(source, clock);
  await acceptDisclaimer();
  return result;
}
