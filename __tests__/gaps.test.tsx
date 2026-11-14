import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

async function recordSession(epochSeqs: number[]) {
  const clock = createManualClock();
  const source = createScriptedDataSource();
  await renderApp(source, clock);
  await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
  await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
  for (const epochSeq of epochSeqs) {
    await act(async () => source.emitEpoch({ epochSeq, meanCF: 1, meanIPI_ms: 1000 }));
  }
  return {
    end: async () => {
      await act(async () => clock.advance(40_000));
      await fireEvent.press(await screen.findByRole('button', { name: 'End session' }));
      await screen.findByText('Session saved to Log.');
    },
  };
}

describe('missed readings and device restarts', () => {
  it('counts readings skipped by epoch_seq as missed, adding no clicks for them', async () => {
    const { end } = await recordSession([1, 2, 5]);
    await end();

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByLabelText('Missed readings: 2 (10 s)')).toBeTruthy();
    await fireEvent.press(await tab('Log'));
    expect(screen.getByLabelText(/, 15 clicks, /)).toBeTruthy();
  });

  it('counts epoch_seq going backwards as a device restart, not a gap', async () => {
    const { end } = await recordSession([10, 11, 0, 1]);
    await end();

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByLabelText('Device restarts: 1')).toBeTruthy();
    expect(screen.queryByLabelText(/^Missed readings/)).toBeNull();
  });

  it('notes missed readings under the live graph', async () => {
    await recordSession([1, 2, 6]);

    expect(screen.getByLabelText(/^Click frequency graph/).props.accessibilityLabel).toMatch(
      /3 missed readings\.$/,
    );
  });
});
