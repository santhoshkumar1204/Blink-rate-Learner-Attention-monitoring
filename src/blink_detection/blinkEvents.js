import { coefficientOfVariation, mean, minMax, pruneByTime, standardDeviation } from './statistics.js';

const IBI_ROLLING_WINDOW_MS = 5 * 60_000;
const BURST_WINDOW_MS = 2_500;
const BURST_MIN_BLINKS = 3;
// Engineering validity filter to exclude unflagged tracking gaps from IBI stats
// (not a clinically established physiological threshold).
export const MAX_VALID_IBI_MS = 20_000;

export function createBlinkEventStore() {
  return {
    events: [],
    intervals: [],
    bursts: [],
    activeBurstKey: null,
    interrupted: false,
    validIntervalCount: 0,
    rejectedIntervalCount: 0,
  };
}

export function markTrackingInterruption(store) {
  if (store.interrupted) return;
  store.interrupted = true;
  store.activeBurstKey = null;
}

export function recordBlinkEvent(
  store,
  blink,
  now = blink.t,
  { maxValidIbiMs = MAX_VALID_IBI_MS } = {}
) {
  const previous = store.events[store.events.length - 1];
  let ibi = 0;

  if (store.interrupted) {
    if (previous && blink.t > previous.t) {
      store.rejectedIntervalCount += 1;
    }
    store.interrupted = false;
  } else if (previous) {
    const rawIbi = blink.t - previous.t;
    if (rawIbi > maxValidIbiMs) {
      store.rejectedIntervalCount += 1;
    } else if (rawIbi > 0) {
      ibi = rawIbi;
      store.intervals.push({ t: blink.t, value: ibi });
      store.validIntervalCount += 1;
    }
  }

  const event = { ...blink, ibi };
  store.events.push(event);

  store.events = pruneByTime(store.events, now, IBI_ROLLING_WINDOW_MS);
  store.intervals = pruneByTime(store.intervals, now, IBI_ROLLING_WINDOW_MS);

  detectBurst(store, now);
  return event;
}

function detectBurst(store, now) {
  const cluster = store.events.filter((event) => now - event.t <= BURST_WINDOW_MS);
  if (cluster.length < BURST_MIN_BLINKS) {
    store.activeBurstKey = null;
    return;
  }

  const first = cluster[0];
  const last = cluster[cluster.length - 1];
  const burstKey = `${first.t}:${last.t}:${cluster.length}`;
  if (store.activeBurstKey === burstKey) return;

  store.activeBurstKey = burstKey;
  store.bursts.push({
    t: last.t,
    start: first.t,
    end: last.t,
    blinkCount: cluster.length,
    duration: last.t - first.t,
  });
  store.bursts = pruneByTime(store.bursts, now, IBI_ROLLING_WINDOW_MS);
}

export function summarizeBlinkEvents(store, now) {
  const intervals = store.intervals.map((item) => item.value);
  const { min, max } = minMax(intervals);
  const avgIbi = mean(intervals);
  const ibiStdDev = standardDeviation(intervals);
  const variabilityIndex = coefficientOfVariation(intervals);
  const sessionMinutes = Math.max(
    1 / 60,
    (now - (store.events[0]?.t ?? now)) / 60_000
  );

  return {
    currentIbi: intervals[intervals.length - 1] ?? 0,
    avgIbi,
    minIbi: min,
    maxIbi: max,
    ibiStdDev,
    variabilityIndex,
    burstCount: store.bursts.length,
    burstFrequency: store.bursts.length / sessionMinutes,
    burstTimestamps: store.bursts.map((burst) => burst.t),
    recentBursts: store.bursts.slice(-10),
    intervalCount: intervals.length,
    validIntervalCount: store.validIntervalCount,
    rejectedIntervalCount: store.rejectedIntervalCount,
  };
}
