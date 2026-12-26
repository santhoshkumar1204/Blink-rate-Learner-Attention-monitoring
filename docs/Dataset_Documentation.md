# Dataset Documentation

## 1. Identified Paper Dataset

* **Files:**
  * `02_Dataset/Original_Exports/attention_session_20260616_233539.csv` (CSV, 41 data rows, 24 columns)
  * `02_Dataset/Original_Exports/attention_session_20260616_233542.json` (JSON, `metadata` + `sessionSummary` + 41 `samples`)
* **Origin:** Exported directly from the browser application via `useSessionRecorder` (`src/sessionRecorder.js`) during a live webcam session on `2026-06-16`.
* **Session Summary (from JSON `metadata` & `sessionSummary`):**
  * `sessionStartedAt`: `2026-06-16T18:02:09.255Z`
  * `sessionStoppedAt`: `2026-06-16T18:05:35.580Z`
  * `sessionDuration`: `206` seconds (first sample `18:02:14.323Z` to last sample `18:05:34.401Z`, `200.078 s` sample span)
  * `sampleIntervalSeconds`: `5` (actual intervals: `4.777 s` to `5.262 s`, mean `5.002 s`, SD `0.123 s`)
  * `sampleCount`: `41`
  * `attentionState` distribution: `High = 14` (`34.15%`), `Medium = 27` (`65.85%`), `Low = 0` (`0%`)
  * `gazeDirection` distribution: `Up = 29`, `Rejected = 12`, `Center = 0`
  * `headDirection` distribution: `Forward = 37`, `Left = 3`, `Right = 1`
  * `attentionDriftTrend` (pre-fix original export): `Stable = 26`, `Improving = 12`, `Declining = 3`

---

## 2. Schema (24 Fields)

| Field | Type | Description |
|---|---|---|
| `timestamp` | ISO-8601 string | UTC timestamp of the 5-second sample |
| `attentionScore` | number | Copy of `finalAttentionScore` (`r = 1.0`) |
| `attentionState` | string | `High` (`>= 70`), `Medium` (`40–69.9`), `Low` (`< 40`) |
| `blinkScore` | number | Blink-module attention score (`0–100`) |
| `blinkConfidence` | number | Blink-module confidence (`0–100`) |
| `fatigueScore` | number | Personalized blink fatigue score (`0–100`) |
| `fatigueConfidence` | number | Personalized profile confidence (`0–1`) |
| `attentionDriftScore` | number | Fatigue-adjusted attention score (`0–100`) |
| `attentionDriftTrend` | string | Trend label (`Stable`/`Improving`/`Declining` in original; `Unavailable` in drift-corrected) |
| `bpm` | number | Rolling 60-second blinks per minute |
| `ibiMean` | number | Mean inter-blink interval (ms) |
| `ibiStd` | number | Standard deviation of IBI (ms) |
| `blinkVariability` | number | IBI coefficient of variation (`ibiStd / ibiMean`) |
| `headScore` | number | Weighted rolling/session forward-head score (`0–100`) |
| `headConfidence` | number | Head-module confidence (`0–100`) |
| `pitch`, `yaw`, `roll` | number | Calibrated head-pose angles (degrees) |
| `headDirection` | string | `Forward`, `Left`, `Right`, `Up`, or `Down` |
| `gazeScore` | number | Weighted rolling/session center-gaze percentage (`0–100`) |
| `gazeConfidence` | number | Gaze-module confidence (`0–100`) |
| `gazeDirection` | string | `Center`, `Left`, `Right`, `Up`, `Down`, or `Rejected` |
| `finalAttentionScore` | number | Confidence-weighted fused score minus conflict penalty (`0–100`) |
| `fusionConfidence` | number | Mean of `blinkConfidence`, `headConfidence`, `gazeConfidence` |

---

## 3. Drift-Corrected Shareable Copy (`02_Dataset/Anonymised_Dataset/`)

* **File:** `attention_session_20260616_233539_drift_corrected.csv`
* **Why created:** The original 206-second recording emitted `attentionDriftTrend` values (`Stable = 26`, `Improving = 12`, `Declining = 3`) using incomplete 5-minute (`60` samples) and 15-minute (`180` samples) windows.
* **Exact correction applied:** In accordance with the updated `recordAttentionDrift()` implementation (`src/analytics/attentionDrift.js`), `attentionDriftTrend` is set to `'Unavailable'` for all 41 rows because `windows.long.available` is `false` for sessions shorter than 15 minutes.
* **Preservation:** All other 23 columns and all numerical measurements are preserved verbatim from `attention_session_20260616_233539.csv`. No synthetic values were generated.

---

## 4. Candidate Datasets Audited and Excluded

Two additional files exist in the project's `datasets/` folder and were **excluded** from this repository:

| Candidate File | Format | Records | Reason Excluded |
|---|---|---|---|
| `Arulmozhi.csv` | CSV | 41,656 frame rows | External EAR blink-detection benchmark dataset (not the multimodal attention session); filename contains an individual's name without documented sharing consent. |
| `blinkrate_data1.csv.xlsx` | XLSX | Sheet `Abisha` | External EAR blink-detection benchmark dataset (not the multimodal attention session); sheet name contains an individual's name without documented sharing consent. |

---

## 5. Known Dataset Inconsistencies & Limitations

1. **Temporal Autocorrelation:** Observations are consecutive ~5-second rolling-window samples from 1 participant, not 41 independent participants.
2. **No Ground Truth:** No external attention labels, task performance scores, or self-reports exist in the dataset.
3. **Pre-Fix Export Values:** The `2026-06-16` export was recorded before code fixes R1.5 (`headConfidence` was constant at `70`), R1.6 (`blinkScore` included redundant `attentionDriftScore` weighting), R1.8 (`attentionDriftTrend` used incomplete windows), and R1.12 (IBI tracking-interruption rejection). Those values were **not** retroactively recalculated where per-frame intermediates are absent from the 5-second export.
4. **Gaze Distribution:** `12` frames were rejected by frame-quality gates and `29` were classified as `Up` (`0` as `Center`), yielding `gazeScore` values between `2.23` and `5.69`.
5. **Privacy & Consent Status:** The 41-row session export contains no names, participant IDs, or video frames. However, **no IRB/ethics approval or participant consent form** is present in the project, so public release requires author confirmation.
