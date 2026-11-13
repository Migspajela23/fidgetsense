import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

const tab = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}, tab`) });

async function setUp() {
  const clock = createManualClock();
  const source = createScriptedDataSource();
  await renderApp(source, clock);

  const record = async (cfs: number[], ms: number) => {
    await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
    await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
    for (const meanCF of cfs) {
      await act(async () => source.emitEpoch({ meanCF, meanIPI_ms: 1000 / meanCF }));
    }
    await act(async () => clock.advance(ms));
    await fireEvent.press(await screen.findByRole('button', { name: 'End session' }));
    await screen.findByText('Session saved to Log.');
  };
  return { record };
}

const repeat = (cf: number, times: number) => Array.from({ length: times }, () => cf);
const label = (pattern: RegExp) => String(screen.getByLabelText(pattern).props.accessibilityLabel);

describe('Export: session report', () => {
  it('says there is nothing to report before any session', async () => {
    await renderApp(createScriptedDataSource());

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByText('No sessions to report yet.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Share report' })).toBeNull();
    expect(screen.queryByText('Sample data')).toBeNull();
  });

  it('reports the latest session with its facts and charts', async () => {
    const { record } = await setUp();
    // 12 calibrating epochs, then 3 Relaxed and 1 Stressed.
    await record([...repeat(1, 12), 1, 1, 1, 2], 80_000);

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByLabelText('Session ID: S-0001')).toBeTruthy();
    expect(screen.getByLabelText(/^Device: Device [A-Z2-9]{4}$/)).toBeTruthy();
    expect(screen.getByLabelText('Duration: 1 min 20 s')).toBeTruthy();
    expect(screen.getByLabelText('Predominant label: Relaxed')).toBeTruthy();
    expect(screen.getByLabelText('Time Relaxed: 75%')).toBeTruthy();
    expect(label(/^Stress timeline/)).toBe(
      'Stress timeline, 5 s per mark: Calibrating for 12, then Relaxed for 3, then Stressed for 1.',
    );
    expect(label(/^Click frequency chart/)).toBe(
      'Click frequency chart, 5 s per bar: highest 120 clicks/min. Baseline 60 clicks/min; Stressed from 90.',
    );
    expect(screen.getByRole('button', { name: 'Share report' })).toBeTruthy();
    expect(screen.getByText(/Not a diagnostic output\./)).toBeTruthy();
    expect(screen.queryByText('Sample data')).toBeNull();
  });

  it('groups a longer session into one-minute marks', async () => {
    const { record } = await setUp();
    await record([...repeat(1, 12), ...repeat(1, 12), ...repeat(2, 12), ...repeat(1, 12)], 240_000);

    await fireEvent.press(await tab('Export'));

    expect(label(/^Stress timeline/)).toBe(
      'Stress timeline, 1 min per mark: Calibrating for 1, then Relaxed for 1, then Stressed for 1, then Relaxed for 1.',
    );
  });

  it('leaves out the Stressed line for a session that ended during calibration', async () => {
    const { record } = await setUp();
    await record(repeat(1, 6), 40_000);

    await fireEvent.press(await tab('Export'));

    expect(await screen.findByLabelText('Predominant label: Calibration only')).toBeTruthy();
    expect(screen.getByLabelText('Time Relaxed: no reading')).toBeTruthy();
    expect(label(/^Click frequency chart/)).toBe(
      'Click frequency chart, 5 s per bar: highest 60 clicks/min. No baseline: the session ended during calibration.',
    );
  });

  it('opens the report for the session tapped in Log', async () => {
    const { record } = await setUp();
    await record(repeat(1, 6), 40_000);
    await record(repeat(1, 6), 50_000);

    await fireEvent.press(await tab('Log'));
    await fireEvent.press(screen.getByLabelText(/^Session S-0001/));

    expect(await screen.findByLabelText('Session ID: S-0001')).toBeTruthy();
    expect(screen).toHavePathname('/share');

    await fireEvent.press(screen.getByRole('button', { name: 'Show the latest session' }));

    expect(await screen.findByLabelText('Session ID: S-0002')).toBeTruthy();
  });
});
