import { fireEvent, screen } from 'expo-router/testing-library';

import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource } from '../test-support/scriptedDataSource';

// Seam 1: render the real app (src/app) and assert only what a user sees.
// Bottom tabs are exposed to accessibility as buttons labelled "<Name>, tab, n of m".
const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

describe('app shell', () => {
  it('opens on Connect and offers Monitor, Sessions and Share tabs', async () => {
    await renderApp(createScriptedDataSource());

    expect(await screen.findByText('Pair FidgetSense in Bluetooth settings first')).toBeTruthy();
    expect(screen).toHavePathname('/connect');
    expect(await tab('Monitor')).toBeTruthy();
    expect(await tab('Sessions')).toBeTruthy();
    expect(await tab('Share')).toBeTruthy();
  });

  it('switches to Sessions when its tab is pressed', async () => {
    await renderApp(createScriptedDataSource());

    await fireEvent.press(await tab('Sessions'));

    expect(await screen.findByText(/completed monitoring sessions/)).toBeTruthy();
    expect(screen).toHavePathname('/sessions');
  });

  it('switches to Share when its tab is pressed', async () => {
    await renderApp(createScriptedDataSource());

    await fireEvent.press(await tab('Share'));

    expect(await screen.findByText(/session report/)).toBeTruthy();
    expect(screen).toHavePathname('/share');
  });

  it('keeps Monitor on Connect until a device is connected', async () => {
    await renderApp(createScriptedDataSource());
    await fireEvent.press(await tab('Sessions'));

    await fireEvent.press(await tab('Monitor'));

    expect(await screen.findByText('Paired devices')).toBeTruthy();
    expect(screen).toHavePathname('/connect');
  });
});
