import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createSimulatedDevice } from '@/data/simulatedDevice';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

async function connect() {
  const clock = createManualClock();
  const source = createScriptedDataSource();
  await renderApp(source, clock);
  await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
  await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
  const emit = async (...cfs: number[]) => {
    for (const meanCF of cfs) {
      await act(async () => source.emitEpoch({ meanCF, meanIPI_ms: 1000 / meanCF }));
    }
  };
  const advance = (ms: number) => act(async () => clock.advance(ms));
  const endSession = async () =>
    fireEvent.press(await screen.findByRole('button', { name: 'End session' }));
  return { emit, advance, endSession };
}

const baseline = Array.from({ length: 12 }, () => 1);

const sessionRows = () =>
  screen
    .getAllByLabelText(/^Session S-\d{4}/)
    .map((row) => String(row.props.accessibilityLabel));

describe('Live: provisional stress label', () => {
  it('calibrates for 60 s with an empty gauge and the provisional tag', async () => {
    const { emit } = await connect();

    expect(screen.getByText('Calibrating…')).toBeTruthy();
    expect(screen.getByText('60 s left')).toBeTruthy();
    expect(screen.getByLabelText(/^Compared with your baseline: calibrating/)).toBeTruthy();
    expect(screen.getByText('Provisional — not a trained model')).toBeTruthy();

    await emit(1);

    expect(screen.getByText('55 s left')).toBeTruthy();
  });

  it('shows Stressed at 1.5× the baseline or more, and Relaxed below it', async () => {
    const { emit } = await connect();
    await emit(...baseline, 2);

    expect(screen.getByText('Stressed')).toBeTruthy();
    expect(screen.getByText('2.0× your baseline')).toBeTruthy();
    expect(
      screen.getByLabelText('Compared with your baseline: 2.0 times. Stressed from 1.5 times.'),
    ).toBeTruthy();
    expect(screen.getByText('Provisional — not a trained model')).toBeTruthy();

    await emit(1.2);

    expect(screen.getByText('Relaxed')).toBeTruthy();
    expect(screen.getByText('1.2× your baseline')).toBeTruthy();
  });

  it('asks for more clicking when the baseline is too low', async () => {
    const { emit } = await connect();
    await emit(...baseline.map(() => 0.1));

    expect(screen.getByText('Calibrating…')).toBeTruthy();
    expect(screen.getByText('Keep clicking to finish calibrating')).toBeTruthy();
  });

  it('shows both labels during the simulated session', async () => {
    const clock = createManualClock();
    await renderApp(createSimulatedDevice(clock), clock);
    await fireEvent.press(await screen.findByRole('button', { name: /FidgetSense/ }));
    await screen.findByLabelText(/^Connected to/);

    await act(async () => clock.advance(70_000));
    expect(screen.getByText('Relaxed')).toBeTruthy();

    await act(async () => clock.advance(30_000));
    expect(screen.getByText('Stressed')).toBeTruthy();
  });
});

describe('Log: session labels and time Relaxed', () => {
  it('labels each session and pools time Relaxed over labelled epochs', async () => {
    const first = await connect();
    // 12 calibrating, then 3 Relaxed and 1 Stressed: predominantly Relaxed.
    await first.emit(...baseline, 1, 1, 1, 2);
    await first.advance(80_000);
    await first.endSession();

    await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
    await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
    // 12 calibrating, then 1 Relaxed and 1 Stressed: a tie.
    await first.emit(...baseline, 1, 2);
    await first.advance(70_000);
    await first.endSession();

    await fireEvent.press(await tab('Log'));

    expect(sessionRows()).toEqual([
      expect.stringMatching(/^Session S-0002, .*, Mixed$/),
      expect.stringMatching(/^Session S-0001, .*, Relaxed$/),
    ]);
    // 4 Relaxed out of 6 labelled epochs.
    expect(screen.getByLabelText('Time Relaxed: 67% across sessions')).toBeTruthy();
  });

  it('shows Calibration only for a session that ended while calibrating', async () => {
    const { emit, advance, endSession } = await connect();
    await emit(1, 1, 1, 1, 1, 1, 1, 1);
    await advance(40_000);
    await endSession();

    await fireEvent.press(await tab('Log'));

    expect(sessionRows()).toEqual([expect.stringMatching(/, Calibration only$/)]);
    expect(screen.getByLabelText('Time Relaxed: no reading')).toBeTruthy();
  });
});
