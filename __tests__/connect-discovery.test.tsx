import { act, fireEvent, screen } from 'expo-router/testing-library';

import { DeviceError } from '@/data/dataSource';

import { createManualClock } from '../test-support/manualClock';
import { renderApp } from '../test-support/renderApp';
import { createScriptedDataSource, scriptedDevice } from '../test-support/scriptedDataSource';

describe('Connect: finding nearby devices', () => {
  it('stops looking after 15 s and offers to scan again', async () => {
    const clock = createManualClock();
    const source = createScriptedDataSource([]);
    await renderApp(source, clock);

    await act(async () => clock.advance(15_000));

    expect(screen.getByText('No FidgetSense found nearby.')).toBeTruthy();
    // Devices found after the scan stopped don't appear.
    await act(async () => source.findDevice({ id: 'ble-4', name: 'FidgetSense-0004' }));
    expect(screen.queryByRole('button', { name: 'FidgetSense-0004' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Scan again' }));

    expect(screen.getByText('Looking for FidgetSense…')).toBeTruthy();
    await act(async () => source.findDevice({ id: 'ble-4', name: 'FidgetSense-0004' }));
    expect(screen.getByRole('button', { name: 'FidgetSense-0004' })).toBeTruthy();
  });

  it('shows the reason a device gives for not connecting', async () => {
    const source = createScriptedDataSource();
    source.failNextConnect(new DeviceError('Live readings from a real FidgetSense come next.'));
    await renderApp(source);

    await fireEvent.press(await screen.findByRole('button', { name: scriptedDevice.name }));

    expect(await screen.findByText('Live readings from a real FidgetSense come next.')).toBeTruthy();
    expect(screen.queryByText(/Couldn't connect/)).toBeNull();
  });

  it('lists each FidgetSense as it is found', async () => {
    const source = createScriptedDataSource([]);
    await renderApp(source);

    expect(await screen.findByText('Looking for FidgetSense…')).toBeTruthy();

    await act(async () => source.findDevice({ id: 'ble-2', name: 'FidgetSense-0002' }));

    expect(screen.getByRole('button', { name: 'FidgetSense-0002' })).toBeTruthy();
  });

  it('says when Bluetooth is off and offers the settings', async () => {
    const source = createScriptedDataSource([]);
    await renderApp(source);

    await act(async () => source.reportProblem('bluetooth-off'));

    expect(screen.getByText('Bluetooth is off. Turn it on to find FidgetSense.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open Bluetooth settings' })).toBeTruthy();
    expect(screen.queryByText('Looking for FidgetSense…')).toBeNull();
  });

  it('asks again for permission when the user taps Try again', async () => {
    const source = createScriptedDataSource([]);
    await renderApp(source);
    await act(async () => source.reportProblem('permission-denied'));

    expect(screen.getByText('FidgetSense needs permission to find nearby devices.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Looking for FidgetSense…')).toBeTruthy();
    await act(async () => source.findDevice({ id: 'ble-3', name: 'FidgetSense-0003' }));
    expect(screen.getByRole('button', { name: 'FidgetSense-0003' })).toBeTruthy();
  });
});
