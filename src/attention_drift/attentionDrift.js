import { clamp, linearSlope, pruneByTime } from './statistics.js';

const DRIFT_HISTORY_MS = 20 * 60_000;
const SHORT_WINDOW_MS = 60_000;
const MEDIUM_WINDOW_MS = 5 * 60_000;
const LONG_WINDOW_MS = 15 * 60_000;
const SAMPLE_INTERVAL_MS = 5_000;
const STABLE_SLOPE_PER_MIN = 2;
const WINDOW_WEIGHTS = [
  ['short', 0.5],
  ['medium', 0.3],
  ['long', 0.2],
];

export function createAttentionDriftStore() {
  return {
    history: [],
  };
}

export function recordAttentionDrift(store, sample, now) {
  const score = attentionScoreFromPersonalizedState(sample);
  store.history.push({
    t: now,
    score,
    fatigueIndex: sample.fatigueIndex,
    bpm: sample.bpm,
    confidence: sample.confidence ?? 0,
  });
  store.history = pruneByTime(store.history, now, DRIFT_HISTORY_MS);

  const windows = {
    short: summarizeWindow(store.history, now, SHORT_WINDOW_MS),
    medium: summarizeWindow(store.history, now, MEDIUM_WINDOW_MS),
    long: summarizeWindow(store.history, now, LONG_WINDOW_MS),
  };

  const availableWindows = WINDOW_WEIGHTS.filter(([key]) => windows[key].available);
  const availableWeightSum = availableWindows.reduce((sum, [, weight]) => sum + weight, 0);
  const slope = availableWeightSum > 0
    ? availableWindows.reduce((sum, [key, weight]) => sum + windows[key].slope * weight, 0) /
      availableWeightSum
    : 0;
  const confidence = windowConfidence(windows);

  // Long-term drift/trend classification requires a complete 15-minute window.
  let trendLabel = 'Unavailable';
  if (windows.long.available && confidence >= 0.35) {
    if (slope > STABLE_SLOPE_PER_MIN) trendLabel = 'Improving';
    else if (slope < -STABLE_SLOPE_PER_MIN) trendLabel = 'Declining';
    else trendLabel = 'Stable';
  }

  return {
    attentionDriftScore: score,
    attentionTrend: slope,
    attentionTrendConfidence: confidence,
    trendConfidence: confidence,
    windows,
    increasingFatigue: windows.long.available && sample.fatigueIndex > 60 && slope < 0,
    stableAttention: trendLabel === 'Stable',
    decliningAttention: trendLabel === 'Declining',
    trendLabel,
    history: store.history,
  };
}

function attentionScoreFromPersonalizedState(sample) {
  const fatiguePenalty = clamp(sample.fatigueIndex, 0, 100);
  const confidence = sample.confidence ?? 0;
  return clamp(100 - fatiguePenalty * confidence, 0, 100);
}

function summarizeWindow(history, now, windowMs) {
  const points = history.filter((point) => now - point.t <= windowMs);
  const expectedSamples = Math.max(3, Math.floor(windowMs / SAMPLE_INTERVAL_MS));
  const spanMs = points.length >= 2 ? points[points.length - 1].t - points[0].t : 0;
  const minRequiredSpanMs = Math.max(0, windowMs - SAMPLE_INTERVAL_MS);
  const available = points.length >= expectedSamples && spanMs >= minRequiredSpanMs;
  const slope = available
    ? linearSlope(
        points,
        (point) => point.t,
        (point) => point.score
      ) * 60_000
    : 0;

  return {
    available,
    slope,
    sampleCount: points.length,
    expectedSamples,
    confidence: available ? clamp(points.length / expectedSamples, 0, 1) : 0,
  };
}

function windowConfidence(windows) {
  return clamp(
    WINDOW_WEIGHTS.reduce(
      (sum, [key, weight]) => sum + (windows[key].available ? windows[key].confidence * weight : 0),
      0
    ),
    0,
    1
  );
}
