import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { DataSourceContext } from './DataSourceContext';
import { EPOCH_SECONDS, type Connection, type Epoch, type PairedDevice } from './dataSource';

type DeviceState = {
  status: 'idle' | 'connecting' | 'connected';
  device: PairedDevice | null;
  latestEpoch: Epoch | null;
  totalClicks: number;
  /** Why the last connection ended, shown on the Connect screen. */
  lastProblem: 'disconnected' | 'connect-failed' | null;
};

const idle: DeviceState = {
  status: 'idle',
  device: null,
  latestEpoch: null,
  totalClicks: 0,
  lastProblem: null,
};

type DeviceContextValue = DeviceState & {
  connect(device: PairedDevice): Promise<void>;
};

const DeviceContext = createContext<DeviceContextValue | null>(null);

export function DeviceProvider({ children }: PropsWithChildren) {
  const source = use(DataSourceContext);
  const [state, setState] = useState(idle);
  const connection = useRef<Connection | null>(null);

  useEffect(() => () => connection.current?.disconnect(), []);

  const connect = useCallback(
    async (device: PairedDevice) => {
      setState({ ...idle, status: 'connecting', device });
      try {
        connection.current = await source.connect(device.id, {
          onEpoch: (epoch) =>
            setState((current) => ({
              ...current,
              latestEpoch: epoch,
              totalClicks: current.totalClicks + Math.round(epoch.meanCF * EPOCH_SECONDS),
            })),
          onDisconnect: () => {
            connection.current = null;
            setState({ ...idle, lastProblem: 'disconnected' });
          },
        });
        setState((current) =>
          current.status === 'connecting' ? { ...current, status: 'connected' } : current,
        );
      } catch {
        setState({ ...idle, lastProblem: 'connect-failed' });
      }
    },
    [source],
  );

  const value = useMemo(() => ({ ...state, connect }), [state, connect]);
  return <DeviceContext value={value}>{children}</DeviceContext>;
}

export function useDevice() {
  const value = use(DeviceContext);
  if (!value) throw new Error('useDevice must be used inside DeviceProvider');
  return value;
}
