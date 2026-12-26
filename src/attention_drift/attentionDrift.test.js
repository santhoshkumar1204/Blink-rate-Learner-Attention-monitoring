import test from 'node:test';
import assert from 'node:assert/strict';
import { createAttentionDriftStore, recordAttentionDrift } from './attentionDrift.js';

const STEP_MS = 5_000;

function runTicks(count, fatigueForIndex) {
  const store = createAttentionDriftStore();
  const start = 1_700_000_000_000;
  let result = null;
  for (let i = 0; i < count; i += 1) {
    const t = start + i * STEP_MS;
    result = recordAttentionDrift(
      store,
      {
        fatigueIndex: fatigueForIndex(i),
        bpm: 15,
        confidence: 1,
      },
      t
    );
  }
  return result;
}

test('short session (<1 min) marks all windows unavailable and trendLabel Unavailable', () => {
  const result = runTicks(6, (i) => i * 5); // 25s span, 6 samples
  assert.equal(result.windows.short.available, false);
  assert.equal(result.windows.medium.available, false);
  assert.equal(result.windows.long.available, false);
  assert.equal(result.attentionTrend, 0);
  assert.equal(result.trendConfidence, 0);
  assert.equal(result.trendLabel, 'Unavailable');
  assert.equal(result.stableAttention, false);
});

test('206s session (41 samples) enables 1m window only and keeps 5m/15m and long-term trend Unavailable', () => {
  const result = runTicks(41, (i) => 10 + i * 0.5); // 200s span, 41 samples
  assert.equal(result.windows.short.available, true);
  assert.equal(result.windows.medium.available, false);
  assert.equal(result.windows.long.available, false);
  assert.equal(result.windows.medium.slope, 0);
  assert.equal(result.windows.long.slope, 0);
  assert.equal(result.trendConfidence, 0.5);
  assert.equal(result.trendLabel, 'Unavailable');
  assert.equal(result.stableAttention, false);
});

test('5-minute session (60 samples) enables 1m and 5m windows while 15m remains Unavailable', () => {
  const result = runTicks(60, (i) => 10 + i * 0.2); // 295s span, 60 samples
  assert.equal(result.windows.short.available, true);
  assert.equal(result.windows.medium.available, true);
  assert.equal(result.windows.long.available, false);
  assert.equal(result.windows.long.slope, 0);
  assert.ok(Math.abs(result.trendConfidence - 0.8) < 1e-9);
  assert.equal(result.trendLabel, 'Unavailable');
});

test('15-minute session (180 samples) enables all windows and classifies Declining/Improving/Stable', () => {
  const declining = runTicks(180, (i) => i * 0.4); // fatigue rises -> drift score declines
  assert.equal(declining.windows.short.available, true);
  assert.equal(declining.windows.medium.available, true);
  assert.equal(declining.windows.long.available, true);
  assert.equal(declining.trendConfidence, 1);
  assert.equal(declining.trendLabel, 'Declining');
  assert.equal(declining.decliningAttention, true);

  const stable = runTicks(180, () => 20);
  assert.equal(stable.trendLabel, 'Stable');
  assert.equal(stable.stableAttention, true);

  const improving = runTicks(180, (i) => 80 - i * 0.4); // fatigue drops -> drift score improves
  assert.equal(improving.trendLabel, 'Improving');
});

