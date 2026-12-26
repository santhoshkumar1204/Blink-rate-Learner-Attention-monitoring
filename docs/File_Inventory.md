# File Inventory

Every file copied into `Research_Materials_Multimodal_Attention_Estimation/` is listed below with its original project location, research module, purpose, key dependencies, and application role.

## 1. Source Code (`01_Source_Code/`)

| Copied Location | Filename | Research Module | Purpose | Original Location | Key Dependencies | Role |
|---|---|---|---|---|---|---|
| `Blink_Detection/` | `useFaceMesh.js` | Blink Detection | Initializes MediaPipe FaceMesh, computes smoothed/dynamic EAR, detects blinks, handles 3 s face-loss watchdog and tracking interruptions | `src/hooks/useFaceMesh.js` | `@mediapipe/face_mesh`, `@mediapipe/camera_utils`, `react` | Core runtime hook |
| `Blink_Detection/` | `useBlinkStats.js` | Blink Detection | Computes rolling 60 s BPM, attention zones, duration histogram, and orchestrates IBI, profile, fatigue, and drift | `src/hooks/useBlinkStats.js` | `blinkEvents.js`, `personalizedProfile.js`, `fatigue.js`, `attentionDrift.js` | Core runtime hook |
| `Blink_Detection/` | `blinkEvents.js` | Blink Detection | Computes IBI, burst detection, and rejects IBIs spanning tracking interruptions or exceeding `20,000 ms` | `src/analytics/blinkEvents.js` | `statistics.js` | Core analytics |
| `Blink_Detection/` | `blinkEvents.test.js` | Blink Detection | Unit tests for normal IBIs, post-interruption rejection, `> 20,000 ms` rejection, and idempotent face-loss handling | `src/analytics/blinkEvents.test.js` | `node:test`, `node:assert`, `blinkEvents.js` | Unit test suite |
| `Blink_Detection/` | `personalizedProfile.js` | Blink Detection | Builds rolling median/MAD baselines for EAR, BPM, IBI, and blink duration | `src/analytics/personalizedProfile.js` | `statistics.js` | Core analytics |
| `Blink_Detection/` | `fatigue.js` | Blink Detection | Estimates personalized fatigue score from robust z-scores against user baseline | `src/analytics/fatigue.js` | `statistics.js` | Core analytics |
| `Blink_Detection/` | `statistics.js` | Shared Utility | Shared statistical primitives (`clamp`, `mean`, `standardDeviation`, `median`, `medianAbsoluteDeviation`, `robustScale`, `robustZScore`, `linearSlope`, `pruneByTime`) | `src/analytics/statistics.js` | None | Required utility |
| `Head_Pose_Estimation/` | `useHeadPose.js` | Head Pose | Manages head-pose estimation, direction classification, and attention metrics state | `src/hooks/useHeadPose.js` | `headPoseCalculation.js`, `headDirection.js`, `headAttentionMetrics.js` | Core runtime hook |
| `Head_Pose_Estimation/` | `headPoseCalculation.js` | Head Pose | Estimates pitch, yaw, roll from FaceMesh landmarks with neutral-pose self-calibration | `src/analytics/headPoseCalculation.js` | `statistics.js` | Core analytics |
| `Head_Pose_Estimation/` | `headDirection.js` | Head Pose | Classifies head direction (`Forward`, `Left`, `Right`, `Up`, `Down`) and tilt | `src/analytics/headDirection.js` | None | Core analytics |
| `Head_Pose_Estimation/` | `headAttentionMetrics.js` | Head Pose | Computes rolling 60 s and session forward-looking head scores | `src/analytics/headAttentionMetrics.js` | `statistics.js` | Core analytics |
| `Gaze_Tracking/` | `useGazeTracking.js` | Gaze Tracking | Manages gaze quality gating, direction classification, 5-target calibration, and gaze confidence | `src/hooks/useGazeTracking.js` | `gazeTracking.js`, `gazeDirection.js`, `gazeCalibration.js`, `gazeMetrics.js` | Core runtime hook |
| `Gaze_Tracking/` | `gazeTracking.js` | Gaze Tracking | Estimates normalized iris ratios and 5-factor frame quality (`assessGazeFrameQuality`) | `src/analytics/gazeTracking.js` | `statistics.js` | Core analytics |
| `Gaze_Tracking/` | `gazeDirection.js` | Gaze Tracking | Classifies gaze direction (`Center`, `Left`, `Right`, `Up`, `Down`) relative to calibrated medians | `src/analytics/gazeDirection.js` | None | Core analytics |
| `Gaze_Tracking/` | `gazeCalibration.js` | Gaze Tracking | Implements 5-target guided calibration, midpoint thresholds, and confusion/validation reports | `src/analytics/gazeCalibration.js` | `statistics.js`, `gazeDirection.js` | Core analytics |
| `Gaze_Tracking/` | `gazeMetrics.js` | Gaze Tracking | Computes rolling 60 s and session center-gaze percentages | `src/analytics/gazeMetrics.js` | `statistics.js` | Core analytics |
| `Attention_Fusion/` | `useAttentionFusion.js` | Attention Fusion | React hook invoking `computeAttentionFusion` and maintaining history store | `src/hooks/useAttentionFusion.js` | `attentionFusion.js` | Core runtime hook |
| `Attention_Fusion/` | `attentionFusion.js` | Attention Fusion & Classification | Computes modality scores/confidences, adaptive weights, `computeConflictPenalty`, `finalAttentionScore`, and `classifyAttentionState` | `src/analytics/attentionFusion.js` | `statistics.js` | Core analytics |
| `Attention_Fusion/` | `attentionFusion.test.js` | Attention Fusion | Unit tests for `stabilityScore`, `headAttentionConfidence`, `blinkAttentionScore`, and fusion | `src/analytics/attentionFusion.test.js` | `node:test`, `node:assert`, `attentionFusion.js` | Unit test suite |
| `Attention_Drift/` | `attentionDrift.js` | Attention Drift | Computes 1 m/5 m/15 m window slopes and gates trend classification (`Unavailable` until 15 m window completes) | `src/analytics/attentionDrift.js` | `statistics.js` | Core analytics |
| `Attention_Drift/` | `attentionDrift.test.js` | Attention Drift | Unit tests for `< 1 m`, `206 s`, `5 m`, and `15 m` window availability | `src/analytics/attentionDrift.test.js` | `node:test`, `node:assert`, `attentionDrift.js` | Unit test suite |
| `Data_Collection_and_Export/` | `App.jsx` | Data Collection | Top-level application wiring webcam, blink, head, gaze, fusion, and debug panels | `src/App.jsx` | All hooks and UI components | Runtime orchestrator |
| `Data_Collection_and_Export/` | `sessionRecorder.js` | Data Collection & Export | 5-second sampler, `createSessionSample`, `createSessionSummary`, `toCsv`, JSON export | `src/sessionRecorder.js` | `react` | Core export module |
| `Data_Collection_and_Export/` | `AttentionFusionDebugPanel.jsx` | Data Collection & Export | UI panel providing Start/Stop/Reset/Export CSV/Export JSON controls | `src/components/AttentionFusionDebugPanel.jsx` | `sessionRecorder.js`, `react` | Runtime UI panel |

* **Empty Source Subfolder:** `01_Source_Code/Attention_Classification/` is empty because `classifyAttentionState` (`High >= 70`, `Medium >= 40`, `Low < 40`) is implemented directly inside `01_Source_Code/Attention_Fusion/attentionFusion.js`.

## 2. Datasets (`02_Dataset/`)

| Copied Location | Filename | Purpose | Original Location |
|---|---|---|---|
| `Original_Exports/` | `attention_session_20260616_233539.csv` | Original 41-row CSV session export | `datasets/attention_session_20260616_233539.csv` |
| `Original_Exports/` | `attention_session_20260616_233542.json` | Original 41-sample JSON export with metadata and summary | `datasets/attention_session_20260616_233542.json` |
| `Anonymised_Dataset/` | `attention_session_20260616_233539_drift_corrected.csv` | Corrected copy setting `attentionDriftTrend` to `Unavailable` for 206 s session | Derived from `datasets/attention_session_20260616_233539.csv` |
| `Dataset_Documentation/` | `Dataset_Documentation.md` | Schema, origin, audit, exclusions, and limitations | Created for this repository |

## 3. Analysis Scripts (`03_Analysis_Scripts/`)

* **All 6 subfolders are empty** (`Data_Preprocessing/`, `Descriptive_Statistics/`, `Correlation_Analysis/`, `Fusion_Comparison/`, `Inferential_Statistics/`, `Visualisation_Scripts/`). The `paper_analytics/` Python scripts were not found in the workspace.

## 4. Results and Outputs (`04_Results_and_Outputs/`)

| Copied Location | Filename | Purpose | Original Location |
|---|---|---|---|
| `Supporting_Results/` | `ATTENTION_FUSION_VALIDATION_REPORT.md` | Fusion mathematics, edge cases, and failure modes | `ATTENTION_FUSION_VALIDATION_REPORT.md` |
| `Supporting_Results/` | `BLINK_ANALYTICS_RESEARCH_REPORT.md` | Personalized blink profile, fatigue, and drift formulas | `BLINK_ANALYTICS_RESEARCH_REPORT.md` |
| `Supporting_Results/` | `GAZE_TRACKING_VALIDATION_REPORT.md` | Gaze ratio thresholds, calibration audit, and limitations | `GAZE_TRACKING_VALIDATION_REPORT.md` |

* **Empty Output Subfolders:** `Figures/`, `Tables/`, and `Statistical_Outputs/` are empty because `paper_outputs/` was not found in the workspace.
