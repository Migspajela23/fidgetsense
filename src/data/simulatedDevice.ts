import type { Clock } from './clock';
import { EPOCH_SECONDS, type DataSource, type Epoch, type NearbyDevice } from './dataSource';

const DEVICE: NearbyDevice = { id: 'simulated-fidgetsense', name: 'FidgetSense-SIM1' };

// One run of the script, in epochs. Elevated clicking starts after the 60 s baseline,
// and the staged disconnect comes after it so a demo always sees both.
const QUIET_EPOCH = 16;
const ELEVATED_FROM = 19;
const ELEVATED_TO = 30;
const SCRIPT_LENGTH = 36;

function pressesIn(epochSeq: number) {
  const position = ((epochSeq - 1) % SCRIPT_LENGTH) + 1;
  if (position === QUIET_EPOCH) return 1;
  const wobble = (position * 7) % 3; // repeatable variation of 0, 1 or 2 presses
  return position >= ELEVATED_FROM && position <= ELEVATED_TO ? 12 + wobble : 5 + wobble;
}

function epochAt(epochSeq: number): Epoch {
  const presses = pressesIn(epochSeq);
  const meanCF = presses / EPOCH_SECONDS;
  if (presses < 2) {
    return { epochSeq, meanCF, meanIPI_ms: NaN, ipiSD_ms: NaN, ipiCV: NaN };
  }
  const meanIPI_ms = (EPOCH_SECONDS * 1000) / presses;
  const ipiCV = 0.2 + (epochSeq % 4) * 0.05;
  return { epochSeq, meanCF, meanIPI_ms, ipiSD_ms: meanIPI_ms * ipiCV, ipiCV };
}

/** A stand-in for the real device. The staged disconnect happens once per instance. */
export function createSimulatedDevice(clock: Clock): DataSource {
  let disconnectStaged = false;

  return {
    discover(listener) {
      listener({ kind: 'found', device: DEVICE });
      return () => {};
    },
    connect: async (_deviceId, listener) => {
      let epochSeq = 0;
      const stop = clock.every(EPOCH_SECONDS * 1000, () => {
        epochSeq += 1;
        listener.onEpoch(epochAt(epochSeq));
        if (epochSeq === SCRIPT_LENGTH && !disconnectStaged) {
          disconnectStaged = true;
          stop();
          listener.onDisconnect();
        }
      });
      return { disconnect: stop };
    },
  };
}
