import { decodeEpochPayload } from '@/data/bleProtocol';

/** Bytes as the firmware sends them (firmware/test/epoch_stats_test.cpp uses the same vector). */
const toBase64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes));

describe('decodeEpochPayload', () => {
  it('reads the 20-byte little-endian payload, keeping NaN for an undefined IPI', () => {
    const payload = toBase64([
      0x01, 0x00, 0x00, 0x00, // epoch_seq 1
      0xcd, 0xcc, 0x4c, 0x3f, // mean_CF 0.8
      0x00, 0x00, 0x7a, 0x44, // mean_IPI_ms 1000
      0x00, 0x00, 0x00, 0x00, // IPI_SD_ms 0
      0x00, 0x00, 0xc0, 0x7f, // IPI_CV NaN
    ]);

    const epoch = decodeEpochPayload(payload);

    expect(epoch).toMatchObject({ epochSeq: 1, meanIPI_ms: 1000, ipiSD_ms: 0 });
    expect(epoch?.meanCF).toBeCloseTo(0.8, 6);
    expect(epoch?.ipiCV).toBeNaN();
  });

  it('reads a large epoch_seq as unsigned', () => {
    const payload = toBase64([0xff, 0xff, 0xff, 0xff, ...Array.from({ length: 16 }, () => 0)]);

    expect(decodeEpochPayload(payload)?.epochSeq).toBe(4294967295);
  });

  it('rejects a payload that is not 20 bytes', () => {
    expect(decodeEpochPayload(toBase64([1, 2, 3]))).toBeNull();
    expect(decodeEpochPayload('')).toBeNull();
  });
});
