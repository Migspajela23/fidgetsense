import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

// Seam 1: render the real app (src/app) and assert only what a user sees.
// Bottom tabs are exposed to accessibility as buttons labelled "<Name>, tab, n of 3".
const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

describe('app shell', () => {
  it('opens on Monitor and offers Monitor, Sessions and Share tabs', async () => {
    await renderRouter('./src/app');

    expect(screen).toHavePathname('/');
    expect(await screen.findByText(/Live stress label/)).toBeTruthy();
    expect(await tab('Monitor')).toBeTruthy();
    expect(await tab('Sessions')).toBeTruthy();
    expect(await tab('Share')).toBeTruthy();
  });

  it('switches to Sessions when its tab is pressed', async () => {
    await renderRouter('./src/app');

    await fireEvent.press(await tab('Sessions'));

    expect(await screen.findByText(/completed monitoring sessions/)).toBeTruthy();
    expect(screen).toHavePathname('/sessions');
  });

  it('switches to Share when its tab is pressed', async () => {
    await renderRouter('./src/app');

    await fireEvent.press(await tab('Share'));

    expect(await screen.findByText(/session report/)).toBeTruthy();
    expect(screen).toHavePathname('/share');
  });
});
