import { act, fireEvent, screen } from 'expo-router/testing-library';

import { createSimulatedDevice } from '@/data/simulatedDevice';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

const pressDevice = async (name: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name }));

async function connectScripted() {
  const source = createScriptedDataSource();
  await renderApp(source);
  await pressDevice(scriptedDevice.name);
  await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
  return source;
}

describe('Connect screen', () => {
  it('tells the user to pair first and lists paired devices', async () => {
    await renderApp(createScriptedDataSource());

    expect(await screen.findByText('Pair FidgetSense in Bluetooth settings first')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Open Bluetooth settings' })).toBeTruthy();
    expect(await screen.findByRole('button', { name: scriptedDevice.name })).toBeTruthy();
  });

  it('says so when nothing is paired', async () => {
    await renderApp(createScriptedDataSource([]));

    expect(await screen.findByText('No paired devices found.')).toBeTruthy();
  });

  it('stays on Connect and explains when connecting fails', async () => {
    const source = createScriptedDataSource();
    source.failNextConnect();
    await renderApp(source);

    await pressDevice(scriptedDevice.name);

    expect(await screen.findByText(/Couldn't connect/)).toBeTruthy();
    expect(screen).toHavePathname('/connect');
  });
});

describe('Monitor readings', () => {
  it('moves to Monitor on connect and shows connection status', async () => {
    await connectScripted();

    expect(screen).toHavePathname('/');
    expect(screen.getByText('Waiting for the first reading…')).toBeTruthy();
    expect(screen.getByLabelText('Total clicks: 0')).toBeTruthy();
  });

  it('shows CF in clicks per minute, average IPI and running total clicks', async () => {
    const source = await connectScripted();

    await act(async () => source.emitEpoch({ epochSeq: 1, meanCF: 1.2, meanIPI_ms: 812.4 }));

    expect(screen.getByLabelText('Frequency: 72 clicks/min')).toBeTruthy();
    expect(screen.getByLabelText('Interval: 0.81s avg IPI')).toBeTruthy();
    expect(screen.getByLabelText('Total clicks: 6')).toBeTruthy();
    expect(screen.queryByText('Waiting for the first reading…')).toBeNull();

    await act(async () => source.emitEpoch({ epochSeq: 2, meanCF: 2, meanIPI_ms: 500 }));

    expect(screen.getByLabelText('Frequency: 120 clicks/min')).toBeTruthy();
    expect(screen.getByLabelText('Interval: 0.50s avg IPI')).toBeTruthy();
    expect(screen.getByLabelText('Total clicks: 16')).toBeTruthy();
  });

  it('shows "—" for IPI but keeps CF when an epoch has fewer than 2 presses', async () => {
    const source = await connectScripted();

    await act(async () =>
      source.emitEpoch({ meanCF: 0.2, meanIPI_ms: NaN, ipiSD_ms: NaN, ipiCV: NaN }),
    );

    expect(screen.getByLabelText('Frequency: 12 clicks/min')).toBeTruthy();
    expect(screen.getByText('—')).toBeTruthy();
    expect(screen.queryByText(/NaN/)).toBeNull();
  });

  it('returns to Connect with a notice when the device disconnects', async () => {
    const source = await connectScripted();

    await act(async () => source.dropConnection());

    expect(await screen.findByText(/disconnected/)).toBeTruthy();
    expect(screen).toHavePathname('/connect');
  });

  it('starts counting from zero after reconnecting', async () => {
    const source = await connectScripted();
    await act(async () => source.emitEpoch({ meanCF: 2 }));
    await act(async () => source.dropConnection());

    await pressDevice(scriptedDevice.name);

    await screen.findByLabelText(`Connected to ${scriptedDevice.name}`);
    expect(screen.getByLabelText('Total clicks: 0')).toBeTruthy();
  });
});

describe('simulated device', () => {
  async function connectSimulated() {
    const clock = createManualClock();
    await renderApp(createSimulatedDevice(clock));
    await pressDevice(/FidgetSense/);
    await screen.findByLabelText(/^Connected to/);
    return (ms: number) => act(async () => clock.advance(ms));
  }

  it('emits a reading every 5 seconds', async () => {
    const advance = await connectSimulated();

    await advance(4999);
    expect(screen.getByText('Waiting for the first reading…')).toBeTruthy();

    await advance(1);
    expect(screen.getByLabelText(/^Frequency: \d+ clicks\/min$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Interval: \d\.\d\ds avg IPI$/)).toBeTruthy();
  });

  it('includes an epoch too quiet to have an IPI', async () => {
    const advance = await connectSimulated();

    await advance(80_000);

    expect(screen.getByText('—')).toBeTruthy();
  });

  it('disconnects once after three minutes, and not again after reconnecting', async () => {
    const advance = await connectSimulated();

    await advance(175_000);
    expect(screen.getByLabelText(/^Connected to/)).toBeTruthy();

    await advance(5_000);
    expect(await screen.findByText(/disconnected/)).toBeTruthy();

    await pressDevice(/FidgetSense/);
    await screen.findByLabelText(/^Connected to/);
    await advance(400_000);
    expect(screen.getByLabelText(/^Connected to/)).toBeTruthy();
  });
});
