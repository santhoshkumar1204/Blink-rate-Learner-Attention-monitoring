import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blinkAttentionScore,
  computeAttentionFusion,
  headAttentionConfidence,
  stabilityScore,
} from './attentionFusion.js';

function makeHead(rollingHeadScore, sessionHeadScore) {
  return {
    calibrationConfidence: 1,
    totalFrames: 30,
    rollingHeadScore,
    sessionHeadScore,
  };
}

test('stabilityScore responds progressively for 0, 1, 25, and 50 point differences', () => {
  assert.equal(stabilityScore([95, 95]), 100);
  assert.equal(stabilityScore([95, 96]), 99);
  assert.equal(stabilityScore([70, 95]), 75);
  assert.equal(stabilityScore([45, 95]), 50);
});

test('headAttentionConfidence preserves 0.45/0.30/0.25 weights without collapsing to 70', () => {
  assert.equal(headAttentionConfidence(makeHead(95, 95)), 100);
  assert.equal(headAttentionConfidence(makeHead(95, 96)), 99.7);
  assert.equal(headAttentionConfidence(makeHead(70, 95)), 92.5);
  assert.equal(headAttentionConfidence(makeHead(45, 95)), 85);
});

test('computeAttentionFusion reflects updated headConfidence progressively', () => {
  const snapshot = computeAttentionFusion({
    blink: { currentBpm: 12, currentZone: { key: 'attentive' }, faceDetected: true },
    head: makeHead(70, 95),
    gaze: { sessionGazeScore: 80, rollingGazeScore: 80, gazeConfidence: 80, frameQuality: { qualityScore: 80 }, calibration: { validationReport: { confidence: 80, reliabilityScore: 'Good' } } },
    now: 1_700_000_000_000,
  });
  assert.equal(snapshot.headConfidence, 92.5);
});

function makePersonalizedBlink({ fatigueScore, bpmZ, ibiZ, blinkDurationZ, attentionDriftScore }) {
  return {
    currentBpm: 15,
    currentZone: { key: 'attentive' },
    faceDetected: true,
    blinkAnalytics: {
      profile: { confidence: 1, sampleCount: 20 },
      fatigue: { fatigueScore, bpmZ, ibiZ, blinkDurationZ },
      attentionDrift: { attentionDriftScore },
    },
  };
}

test('blinkAttentionScore uses 0.5833 * inverseFatigue + 0.4167 * baselineNormality and stays in [0, 100]', () => {
  // fatigueScore = 20 -> inverseFatigueScore = 80
  // z = [0, 0, 0] -> baselineNormalityScore = 100
  const score = blinkAttentionScore(
    makePersonalizedBlink({
      fatigueScore: 20,
      bpmZ: 0,
      ibiZ: 0,
      blinkDurationZ: 0,
      attentionDriftScore: 80,
    })
  );
  const expected = 0.5833 * 80 + 0.4167 * 100;
  assert.ok(Math.abs(score - expected) < 1e-9);
  assert.ok(score >= 0 && score <= 100);

  const minScore = blinkAttentionScore(
    makePersonalizedBlink({
      fatigueScore: 150,
      bpmZ: 10,
      ibiZ: 10,
      blinkDurationZ: 10,
      attentionDriftScore: 100,
    })
  );
  assert.equal(minScore, 0);

  const maxScore = blinkAttentionScore(
    makePersonalizedBlink({
      fatigueScore: -10,
      bpmZ: 0,
      ibiZ: 0,
      blinkDurationZ: 0,
      attentionDriftScore: 0,
    })
  );
  assert.equal(maxScore, 100);
});

test('blinkAttentionScore is independent of attentionDriftScore when fatigue and z-scores are constant', () => {
  const scoreA = blinkAttentionScore(
    makePersonalizedBlink({
      fatigueScore: 30,
      bpmZ: 1,
      ibiZ: -1,
      blinkDurationZ: 1,
      attentionDriftScore: 0,
    })
  );
  const scoreB = blinkAttentionScore(
    makePersonalizedBlink({
      fatigueScore: 30,
      bpmZ: 1,
      ibiZ: -1,
      blinkDurationZ: 1,
      attentionDriftScore: 100,
    })
  );
  assert.equal(scoreA, scoreB);
});

