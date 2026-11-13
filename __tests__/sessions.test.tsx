import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createSimulatedDevice } from '@/data/simulatedDevice';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });
const openLog = async () => fireEvent.press(await tab('Log'));
const endSession = async () =>
  fireEvent.press(await screen.findByRole('button', { name: 'End session' }));

async function startSession() {
  const clock = createManualClock();
  const source = createScriptedDataSource();
  await renderApp(source, clock);
  await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
  await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
  const advance = (ms: number) => act(async () => clock.advance(ms));
  const emit = (epoch: Parameters<typeof source.emitEpoch>[0]) =>
    act(async () => source.emitEpoch(epoch));
  return { source, advance, emit };
}

const sessionRows = () =>
  screen
    .getAllByLabelText(/^Session S-\d{4}/)
    .map((row) => String(row.props.accessibilityLabel));

describe('sessions', () => {
  it('says there are no sessions before any are recorded', async () => {
    await renderApp(createScriptedDataSource());

    await openLog();

    expect(await screen.findByText('No sessions yet.')).toBeTruthy();
    expect(screen.getByLabelText('Sessions: 0 recorded')).toBeTruthy();
    expect(screen.queryByText('Sample data')).toBeNull();
  });

  it('saves a session of 30 s or more when the user ends it', async () => {
    const { advance, emit } = await startSession();
    await emit({ epochSeq: 1, meanCF: 1.2, meanIPI_ms: 800 });
    await emit({ epochSeq: 2, meanCF: 0.4, meanIPI_ms: 2000 });
    await emit({ epochSeq: 3, meanCF: 0.2, meanIPI_ms: NaN, ipiSD_ms: NaN, ipiCV: NaN });
    await advance(30_000);

    await endSession();

    expect(await screen.findByText('Session saved to Log.')).toBeTruthy();
    expect(screen).toHavePathname('/connect');

    await openLog();

    expect(await screen.findByLabelText('Sessions: 1 recorded')).toBeTruthy();
    // 9 clicks; the mean IPI weights each epoch by its intervals and skips the NaN one.
    expect(sessionRows()).toEqual([expect.stringMatching(/30 s, average interval 1\.00s, 9 clicks, Calibration only$/)]);
    expect(screen.queryByText('No sessions yet.')).toBeNull();
  });

  it('discards a session shorter than 30 s', async () => {
    const { advance } = await startSession();
    await advance(29_000);

    await endSession();

    expect(await screen.findByText(/under 30 seconds, so it wasn't saved/)).toBeTruthy();

    await openLog();

    expect(await screen.findByText('No sessions yet.')).toBeTruthy();
  });

  it('saves the session when the device disconnects', async () => {
    const { source, advance, emit } = await startSession();
    await emit({ meanCF: 2, meanIPI_ms: 500 });
    await advance(65_000);

    await act(async () => source.dropConnection());

    expect(await screen.findByText(/disconnected\. Your session was saved to Log\./)).toBeTruthy();

    await openLog();

    expect(sessionRows()).toEqual([
      expect.stringMatching(/1 min 5 s, average interval 0\.50s, 10 clicks, Calibration only$/),
    ]);
  });

  it('lists the newest session first, with no interval when there was none', async () => {
    const { advance, emit } = await startSession();
    await emit({ meanCF: 0.2, meanIPI_ms: NaN, ipiSD_ms: NaN, ipiCV: NaN });
    await advance(40_000);
    await endSession();

    await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
    await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
    await emit({ meanCF: 1, meanIPI_ms: 1000 });
    await advance(60_000);
    await endSession();

    await openLog();

    expect(await screen.findByLabelText('Sessions: 2 recorded')).toBeTruthy();
    expect(sessionRows()).toEqual([
      expect.stringMatching(/^Session S-0002, .*, 1 min, average interval 1\.00s, 5 clicks, Calibration only$/),
      expect.stringMatching(/^Session S-0001, .*, 40 s, average interval none, 1 clicks, Calibration only$/),
    ]);
  });

  it('leaves time Relaxed empty until sessions are labelled', async () => {
    const { advance } = await startSession();
    await advance(30_000);
    await endSession();

    await openLog();

    expect(await screen.findByLabelText('Time Relaxed: no reading')).toBeTruthy();
  });

  it('saves the simulated session when the staged disconnect happens', async () => {
    const clock = createManualClock();
    await renderApp(createSimulatedDevice(clock), clock);
    await fireEvent.press(await screen.findByRole('button', { name: /FidgetSense/ }));
    await screen.findByLabelText(/^Connected to/);

    await act(async () => clock.advance(180_000));

    expect(await screen.findByText(/Your session was saved to Log\./)).toBeTruthy();

    await openLog();

    expect(sessionRows()).toEqual([expect.stringMatching(/, 3 min, /)]);
  });
});
