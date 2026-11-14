import type { DataSource } from './dataSource';

/**
 * Discovers from several sources at once and routes each connect to the source that found
 * that device. Lets the simulator stay available next to real Bluetooth devices.
 */
export function combineDataSources(sources: DataSource[]): DataSource {
  const owner = new Map<string, DataSource>();
  return {
    discover(listener) {
      const stops = sources.map((source) =>
        source.discover((event) => {
          if (event.kind === 'found') owner.set(event.device.id, source);
          listener(event);
        }),
      );
      return () => stops.forEach((stop) => stop());
    },
    connect(deviceId, listener) {
      const source = owner.get(deviceId);
      if (!source) return Promise.reject(new Error(`Unknown device ${deviceId}`));
      return source.connect(deviceId, listener);
    },
  };
}
