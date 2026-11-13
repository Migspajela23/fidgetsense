import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

async function connect() {
  const source = createScriptedDataSource();
  await renderApp(source, createManualClock());
  await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));
  await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
  const emit = async (...cfs: number[]) => {
    for (const meanCF of cfs) {
      await act(async () => source.emitEpoch({ meanCF, meanIPI_ms: 1000 / meanCF }));
    }
  };
  return { emit };
}

const chart = () => screen.getByLabelText(/^Click frequency graph/);
const chartLabel = () => String(chart().props.accessibilityLabel);

describe('Live: click frequency graph', () => {
  it('waits for two readings before drawing', async () => {
    const { emit } = await connect();

    expect(chartLabel()).toBe('Click frequency graph: waiting for two readings.');
    expect(screen.getByText('The graph starts after two readings.')).toBeTruthy();

    await emit(1);
    expect(chartLabel()).toBe('Click frequency graph: waiting for two readings.');
  });

  it('summarises the readings so far in clicks per minute', async () => {
    const { emit } = await connect();

    await emit(1, 2, 1.5);

    expect(chartLabel()).toBe(
      'Click frequency graph, last 15 s: now 90 clicks/min, lowest 60, highest 120.',
    );
    expect(screen.queryByText('The graph starts after two readings.')).toBeNull();
  });

  it('adds the baseline and the Stressed line once calibration ends', async () => {
    const { emit } = await connect();

    await emit(...Array.from({ length: 12 }, () => 1), 2);

    expect(chartLabel()).toMatch(/Baseline 60 clicks\/min; Stressed from 90\.$/);
  });

  it('shows the last 3 minutes once the session is longer', async () => {
    const { emit } = await connect();

    await emit(...Array.from({ length: 40 }, (_, i) => (i < 4 ? 3 : 1)));

    // The four fast epochs have scrolled out of the 36-epoch window.
    expect(chartLabel()).toMatch(/^Click frequency graph, last 3 min: now 60 clicks\/min, lowest 60, highest 60\./);
  });

  it('keeps the total clicks with the graph', async () => {
    const { emit } = await connect();

    await emit(1, 2);

    expect(screen.getByLabelText('Total clicks: 15')).toBeTruthy();
  });
});
