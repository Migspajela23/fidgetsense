import { fireEvent, screen } from 'expo-router/testing-library';

import { acceptDisclaimer, renderApp, renderAppAtLaunch } from '../test-support/renderApp';
import { createScriptedDataSource } from '../test-support/scriptedDataSource';

// Seam 1: render the real app (src/app) and assert only what a user sees.
// Bottom tabs are exposed to accessibility as buttons labelled "<Name>, tab, n of m".
const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

describe('app shell', () => {
  it('shows the non-diagnostic notice on launch until it is accepted', async () => {
    await renderAppAtLaunch(createScriptedDataSource());

    expect(await screen.findByText('NOT a medical diagnostic device')).toBeTruthy();

    await acceptDisclaimer();

    expect(screen.queryByText('NOT a medical diagnostic device')).toBeNull();
  });

  it('opens on Connect and offers Live, Log and Export tabs', async () => {
    await renderApp(createScriptedDataSource());

    expect(await screen.findByText('Pair FidgetSense in Bluetooth settings first')).toBeTruthy();
    expect(screen).toHavePathname('/connect');
    expect(await tab('Live')).toBeTruthy();
    expect(await tab('Log')).toBeTruthy();
    expect(await tab('Export')).toBeTruthy();
  });

  it('switches to Sessions when the Log tab is pressed', async () => {
    await renderApp(createScriptedDataSource());

    await fireEvent.press(await tab('Log'));

    expect(await screen.findByText('Session history')).toBeTruthy();
    expect(screen.getByText('Sample data')).toBeTruthy();
    expect(screen.getByLabelText('Sessions: 6 recorded')).toBeTruthy();
    expect(screen.getByLabelText('Time Relaxed: 61% across sessions')).toBeTruthy();
    expect(screen.getByText('Nov 5, 2026 · 2:30 PM')).toBeTruthy();
    expect(screen).toHavePathname('/sessions');
  });

  it('switches to Share when the Export tab is pressed', async () => {
    await renderApp(createScriptedDataSource());

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByText('Sample data')).toBeTruthy();
    expect(screen.getByText('S-0006')).toBeTruthy();
    expect(screen.getByText('Device K7QX')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Share report' })).toBeTruthy();
    expect(screen.getByText('Stress timeline')).toBeTruthy();
    expect(screen.getByText('Click frequency')).toBeTruthy();
    expect(screen).toHavePathname('/share');
  });

  it('keeps Monitor on Connect until a device is connected', async () => {
    await renderApp(createScriptedDataSource());
    await fireEvent.press(await tab('Log'));

    await fireEvent.press(await tab('Live'));

    expect(await screen.findByText('Paired devices')).toBeTruthy();
    expect(screen).toHavePathname('/connect');
  });
});
