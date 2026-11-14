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

import type { Classification, SessionClassifier } from './classifier';
import { ClassifierContext } from './ClassifierContext';
import { ClockContext } from './ClockContext';
import { DataSourceContext } from './DataSourceContext';
import { DeviceError, type Connection, type Epoch, type NearbyDevice } from './dataSource';
import {
  clicksIn,
  MIN_SESSION_MS,
  randomDeviceLabel,
  sequenceChange,
  type Session,
  type SessionEpoch,
} from './session';

/** What happened to the session when a connection ended. */
export type SessionOutcome = 'saved' | 'too-short' | 'none';

/** Shown on the Connect screen after a connection ends. */
export type ConnectNotice =
  | { kind: 'disconnected'; session: SessionOutcome }
  | { kind: 'ended'; session: SessionOutcome }
  /** `reason` is a message written for the user, when the source gave one. */
  | { kind: 'connect-failed'; reason?: string };

type DeviceState = {
  status: 'idle' | 'connecting' | 'connected';
  device: NearbyDevice | null;
  latestEpoch: Epoch | null;
  /** The classifier's result for the latest epoch; null until the first reading. */
  latestClassification: Classification | null;
  /** Every epoch of the session being recorded, oldest first, with labels. */
  sessionEpochs: SessionEpoch[];
  totalClicks: number;
  notice: ConnectNotice | null;
};

const idle: DeviceState = {
  status: 'idle',
  device: null,
  latestEpoch: null,
  latestClassification: null,
  sessionEpochs: [],
  totalClicks: 0,
  notice: null,
};

type RecordingSession = {
  deviceLabel: string;
  startedAt: number;
  epochs: SessionEpoch[];
  classifier: SessionClassifier;
  baselineCF: number | null;
};

type DeviceContextValue = DeviceState & {
  /** Saved sessions, newest first. In memory only: a reload clears them. */
  sessions: Session[];
  connect(device: NearbyDevice): Promise<void>;
  /** Disconnects and ends the current session, saving it if it lasted 30 s or more. */
  endSession(): void;
};

const DeviceContext = createContext<DeviceContextValue | null>(null);

export function DeviceProvider({ children }: PropsWithChildren) {
  const source = use(DataSourceContext);
  const clock = use(ClockContext);
  const classifier = use(ClassifierContext);
  const [state, setState] = useState(idle);
  const [sessions, setSessions] = useState<Session[]>([]);
  const connection = useRef<Connection | null>(null);
  const recording = useRef<RecordingSession | null>(null);
  const sessionCount = useRef(0);

  useEffect(() => () => connection.current?.disconnect(), []);

  const finishSession = useCallback(
    (endReason: Session['endReason']): SessionOutcome => {
      const current = recording.current;
      recording.current = null;
      if (!current) return 'none';

      const endedAt = clock.now();
      if (endedAt - current.startedAt < MIN_SESSION_MS) return 'too-short';

      sessionCount.current += 1;
      const session: Session = {
        id: `S-${String(sessionCount.current).padStart(4, '0')}`,
        deviceLabel: current.deviceLabel,
        startedAt: current.startedAt,
        endedAt,
        endReason,
        epochs: [...current.epochs],
        baselineCF: current.baselineCF,
      };
      setSessions((saved) => [session, ...saved]);
      return 'saved';
    },
    [clock],
  );

  const connect = useCallback(
    async (device: NearbyDevice) => {
      setState({ ...idle, status: 'connecting', device });
      recording.current = {
        deviceLabel: randomDeviceLabel(),
        startedAt: clock.now(),
        epochs: [],
        classifier: classifier.startSession(),
        baselineCF: null,
      };
      try {
        connection.current = await source.connect(device.id, {
          onEpoch: (epoch) => {
            const session = recording.current;
            const classification = session ? session.classifier.classify(epoch) : null;
            const sessionEpoch: SessionEpoch | null =
              session && classification
                ? {
                    ...epoch,
                    receivedAt: clock.now(),
                    label: classification.label,
                    ...sequenceChange(session.epochs.at(-1)?.epochSeq ?? null, epoch.epochSeq),
                  }
                : null;
            if (session && sessionEpoch) session.epochs.push(sessionEpoch);
            if (session && classification && classification.label !== 'Calibrating') {
              session.baselineCF = classification.baselineCF;
            }
            setState((current) => ({
              ...current,
              latestEpoch: epoch,
              latestClassification: classification,
              sessionEpochs: sessionEpoch
                ? [...current.sessionEpochs, sessionEpoch]
                : current.sessionEpochs,
              totalClicks: current.totalClicks + clicksIn(epoch),
            }));
          },
          onDisconnect: () => {
            connection.current = null;
            const outcome = finishSession('disconnected');
            setState({ ...idle, notice: { kind: 'disconnected', session: outcome } });
          },
        });
        setState((current) =>
          current.status === 'connecting' ? { ...current, status: 'connected' } : current,
        );
      } catch (error) {
        recording.current = null;
        const reason = error instanceof DeviceError ? error.message : undefined;
        setState({ ...idle, notice: { kind: 'connect-failed', reason } });
      }
    },
    [source, clock, classifier, finishSession],
  );

  const endSession = useCallback(() => {
    const current = connection.current;
    connection.current = null;
    current?.disconnect();
    const outcome = finishSession('user');
    setState({ ...idle, notice: { kind: 'ended', session: outcome } });
  }, [finishSession]);

  const value = useMemo(
    () => ({ ...state, sessions, connect, endSession }),
    [state, sessions, connect, endSession],
  );
  return <DeviceContext value={value}>{children}</DeviceContext>;
}

export function useDevice() {
  const value = use(DeviceContext);
  if (!value) throw new Error('useDevice must be used inside DeviceProvider');
  return value;
}
