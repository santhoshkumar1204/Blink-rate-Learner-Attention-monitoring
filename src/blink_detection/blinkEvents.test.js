import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBlinkEventStore,
  markTrackingInterruption,
  MAX_VALID_IBI_MS,
  recordBlinkEvent,
  summarizeBlinkEvents,
} from './blinkEvents.js';

test('normal consecutive blink intervals are recorded as valid IBIs', () => {
  const store = createBlinkEventStore();
  const t0 = 1_700_000_000_000;

  const e1 = recordBlinkEvent(store, { t: t0, duration: 120 }, t0);
  const e2 = recordBlinkEvent(store, { t: t0 + 3_000, duration: 140 }, t0 + 3_000);
  const e3 = recordBlinkEvent(store, { t: t0 + 7_000, duration: 110 }, t0 + 7_000);

  assert.equal(e1.ibi, 0);
  assert.equal(e2.ibi, 3_000);
  assert.equal(e3.ibi, 4_000);

  const summary = summarizeBlinkEvents(store, t0 + 7_000);
  assert.equal(summary.validIntervalCount, 2);
  assert.equal(summary.rejectedIntervalCount, 0);
  assert.equal(summary.intervalCount, 2);
  assert.equal(summary.avgIbi, 3_500);
});

test('first blink after tracking interruption does not generate IBI across gap and starts new segment', () => {
  const store = createBlinkEventStore();
  const t0 = 1_700_000_000_000;

  recordBlinkEvent(store, { t: t0, duration: 120 }, t0);
  recordBlinkEvent(store, { t: t0 + 3_000, duration: 120 }, t0 + 3_000);

  markTrackingInterruption(store);
  assert.equal(store.interrupted, true);

  // First blink after recovery (8s gap) must not produce an 8s IBI
  const afterGap = recordBlinkEvent(store, { t: t0 + 11_000, duration: 130 }, t0 + 11_000);
  assert.equal(afterGap.ibi, 0);
  assert.equal(store.interrupted, false);

  // Subsequent blink in the new segment produces a valid IBI
  const nextValid = recordBlinkEvent(store, { t: t0 + 14_500, duration: 130 }, t0 + 14_500);
  assert.equal(nextValid.ibi, 3_500);

  const summary = summarizeBlinkEvents(store, t0 + 14_500);
  assert.equal(summary.validIntervalCount, 2);
  assert.equal(summary.rejectedIntervalCount, 1);
  assert.equal(summary.avgIbi, 3_250);
});

test('intervals exceeding MAX_VALID_IBI_MS (20,000 ms) are rejected', () => {
  const store = createBlinkEventStore();
  const t0 = 1_700_000_000_000;

  recordBlinkEvent(store, { t: t0, duration: 120 }, t0);
  const tooLong = recordBlinkEvent(
    store,
    { t: t0 + MAX_VALID_IBI_MS + 1, duration: 120 },
    t0 + MAX_VALID_IBI_MS + 1
  );
  assert.equal(tooLong.ibi, 0);

  const summary = summarizeBlinkEvents(store, t0 + MAX_VALID_IBI_MS + 1);
  assert.equal(summary.validIntervalCount, 0);
  assert.equal(summary.rejectedIntervalCount, 1);
  assert.equal(summary.intervalCount, 0);
});

test('repeated face-loss notifications are idempotent and do not double-count rejections', () => {
  const store = createBlinkEventStore();
  const t0 = 1_700_000_000_000;

  recordBlinkEvent(store, { t: t0, duration: 120 }, t0);
  markTrackingInterruption(store);
  markTrackingInterruption(store);
  markTrackingInterruption(store);

  const recoveryBlink = recordBlinkEvent(store, { t: t0 + 5_000, duration: 120 }, t0 + 5_000);
  assert.equal(recoveryBlink.ibi, 0);

  const summary = summarizeBlinkEvents(store, t0 + 5_000);
  assert.equal(summary.rejectedIntervalCount, 1);
  assert.equal(summary.validIntervalCount, 0);
});

