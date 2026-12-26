# Multi-Modal Attention State Estimation Using Oculometric, Head Pose, and Gaze Tracking Signals With Adaptive Confidence-Weighted Fusion

## Paper and Publication Information

* **Status:** Unpublished manuscript undergoing peer-review revision (not yet published).
* **DOI:** To be added after publication.

---

## Overview

This repository provides the client-side implementation and technical documentation for a browser-native multimodal attention-monitoring framework. Using webcam input processed locally via MediaPipe FaceMesh, the system extracts:

1. **Oculometric Blink Signals:** Smoothed/dynamic Eye Aspect Ratio (EAR), blink duration, inter-blink intervals (IBI) with tracking-interruption rejection, personalized median/MAD baselines, and robust z-score fatigue estimation.
2. **Head-Pose Signals:** Pitch, yaw, and roll estimation with neutral-pose self-calibration, directional classification, and forward-looking attention scores.
3. **Gaze-Tracking Signals:** Normalized iris ratios, five-factor frame-quality gating, five-target guided calibration, and center-looking gaze scores.

These three modalities are combined via **adaptive confidence-weighted fusion** with a pairwise **conflict penalty** when confident modalities disagree, yielding a bounded `0–100` attention score and categorical state (`High`, `Medium`, `Low`). A parallel rolling-window module estimates **attention drift** over 1-minute, 5-minute, and 15-minute horizons, gating trend labels as `Unavailable` until the full 15-minute window is observed.

> **Scope Note:** The current system is an explainable, deterministic research prototype. Reported scores reflect internal heuristic and confidence-weighted fusion outputs rather than accuracy validated against independent ground-truth attention labels.

---

## Citation

### Plain-Text Citation

Dhivya Bharkavi S., Mohanavalli S., Santhoshkumar R., & Smriti Sethu Narayanan. *Multi-Modal Attention State Estimation Using Oculometric, Head Pose, and Gaze Tracking Signals With Adaptive Confidence-Weighted Fusion*. Unpublished manuscript submitted for journal review. Code repository: https://github.com/santhoshkumar1204/Blink-rate-Learner-Attention-monitoring (DOI to be added after publication).

### BibTeX

*(Only the `doi` field is reserved for post-publication update.)*

```bibtex
@unpublished{dhivyabharkavi_multimodal_attention,
  title  = {Multi-Modal Attention State Estimation Using Oculometric, Head Pose, and Gaze Tracking Signals With Adaptive Confidence-Weighted Fusion},
  author = {Dhivya Bharkavi, S. and Mohanavalli, S. and Santhoshkumar, R. and Smriti Sethu Narayanan},
  note   = {Manuscript submitted for journal review; code repository at https://github.com/santhoshkumar1204/Blink-rate-Learner-Attention-monitoring},
  doi    = {TO_BE_ADDED_AFTER_PUBLICATION}
}
```

---

## Repository Contents

```text
Blink-rate-Learner-Attention-monitoring/
├── README.md
├── .gitignore
├── package.json
├── package-lock.json
├── src/
│   ├── blink_detection/          # FaceMesh EAR, blink events/IBI, personalized profile, fatigue, statistics
│   ├── head_pose_estimation/     # Pose geometry, neutral calibration, direction & forward-looking score
│   ├── gaze_tracking/            # Iris ratios, quality gating, 5-target calibration, gaze score
│   ├── attention_fusion/         # Confidence-weighted fusion, conflict penalty, state classification
│   ├── attention_classification/ # Empty; classifyAttentionState() is in attention_fusion/attentionFusion.js
│   ├── attention_drift/          # 1m / 5m / 15m rolling-window drift & availability gating
│   └── data_collection/          # App orchestrator, 5s session recorder, CSV/JSON export panel
├── data/
│   ├── README.md                 # Notice that the session dataset is not distributed publicly
│   ├── anonymised/               # Excluded via .gitignore
│   └── documentation/
├── analysis/                     # Empty; offline statistical scripts (paper_analytics/) are not included
├── outputs/
│   ├── figures/                  # Empty; manuscript figures are not included
│   ├── tables/                   # Empty; manuscript tables are not included
│   ├── statistical_outputs/      # Empty; statistical test CSVs are not included
│   └── validation_reports/       # Module technical & validation reports
└── docs/
    ├── Software_Requirements.md
    ├── Execution_Instructions.md
    ├── Dataset_Documentation.md
    ├── File_Inventory.md
    └── Reproducibility_Notes.md
```

---

## System Architecture

```mermaid
flowchart TD
    Cam["Webcam Video Stream"] --> FM["MediaPipe FaceMesh (useFaceMesh.js)"]

    FM -->|"Blink events & EAR"| Blink["Blink Analytics (useBlinkStats.js, blinkEvents.js, personalizedProfile.js, fatigue.js)"]
    FM -->|"468 + Iris Landmarks"| Head["Head Pose (useHeadPose.js, headPoseCalculation.js, headDirection.js, headAttentionMetrics.js)"]
    FM -->|"468 + Iris Landmarks"| Gaze["Gaze Tracking (useGazeTracking.js, gazeTracking.js, gazeDirection.js, gazeCalibration.js, gazeMetrics.js)"]

    Blink -->|"Parallel rolling windows (1m / 5m / 15m)"| Drift["Attention Drift (attentionDrift.js)"]

    Blink -->|"blinkScore & blinkConfidence"| Fusion["Adaptive Confidence-Weighted Fusion (computeAttentionFusion in attentionFusion.js)"]
    Head -->|"headScore & headConfidence"| Fusion
    Gaze -->|"gazeScore & gazeConfidence"| Fusion

    Fusion --> Penalty["Pairwise Conflict Penalty (computeConflictPenalty)"]
    Penalty --> Final["finalAttentionScore (0-100)"]
    Final --> Class["Attention State Classification (classifyAttentionState: High / Medium / Low)"]
    Class --> Rec["5s Session Recorder & CSV/JSON Export (sessionRecorder.js)"]
    Drift -->|"attentionDriftScore & trendLabel"| Rec
```

---

## Technical Implementation

* **Blink Detection & Oculometric Features (`src/blink_detection/`):** Computes smoothed EAR across 6 landmarks per eye (`DEFAULT_EAR_THRESHOLD = 0.21`, adaptive median baseline `* 0.82` after 100 open-eye frames). `blinkEvents.js` computes inter-blink intervals (IBI), rejects IBIs spanning tracking interruptions (including a 3-second watchdog timeout) or exceeding `20,000 ms`, and detects blink bursts (`>= 3` blinks within `2,500 ms`). `personalizedProfile.js` maintains rolling median/MAD baselines (`EAR`, `BPM`, `IBI`, `duration`), and `fatigue.js` converts directional robust z-scores into `fatigueScore` (`0–100`).
* **Head-Pose Estimation (`src/head_pose_estimation/`):** `headPoseCalculation.js` estimates pitch, yaw, and roll from facial anchors with neutral-pose self-calibration. `headDirection.js` classifies `Forward`, `Left`, `Right`, `Up`, and `Down`, and `headAttentionMetrics.js` computes rolling 60 s and session forward-looking percentages.
* **Gaze Tracking & Calibration (`src/gaze_tracking/`):** `gazeTracking.js` normalizes iris center coordinates inside each eye bounding box and runs a 5-factor quality gate (`assessGazeFrameQuality`), marking failed frames as `Rejected`. `gazeCalibration.js` provides a 5-target (`Center`, `Left`, `Right`, `Up`, `Down`, 5 s each) calibration flow deriving midpoint thresholds. `gazeMetrics.js` tracks the percentage of valid frames classified as `Center`.
* **Confidence-Weighted Fusion & Conflict Penalty (`src/attention_fusion/attentionFusion.js`):** Normalizes `blinkConfidence`, `headConfidence`, and `gazeConfidence` into fusion weights, computes the weighted modality sum, and subtracts `computeConflictPenalty` (up to `20` points when two modalities have `min(confidence) >= 45` and `|score_a - score_b| >= 45`).
* **Attention-State Classification (`src/attention_fusion/attentionFusion.js`):** `classifyAttentionState(score)` assigns `High` (`>= 70`), `Medium` (`40–69.9`), or `Low` (`< 40`).
* **Attention Drift (`src/attention_drift/attentionDrift.js`):** Evaluates 1-minute (`12` samples), 5-minute (`60` samples), and 15-minute (`180` samples) windows at 5 s intervals. Windows are gated by sample count and time span; `trendLabel` (`Improving`, `Stable`, `Declining`) is emitted only when the 15-minute window is complete, otherwise returning `'Unavailable'`.
* **Session Recording & Export (`src/data_collection/sessionRecorder.js`):** Samples 24 fields every 5 seconds and exports CSV and JSON (with `metadata` and `sessionSummary`).

---

## Dataset Description

The pilot session analysed in the manuscript consists of:

* **Participants / Sessions:** 1 individual, 1 live browser webcam session (not independent participants).
* **Observations:** 41 consecutive samples at ~5-second intervals (`206 s` total duration).
* **Attention-State Distribution:** `High = 14` (`34.15%`), `Medium = 27` (`65.85%`), `Low = 0` (`0%`).
* **Distribution Scope:** The individual session CSV/JSON exports are not distributed in this public repository. Raw webcam recordings and identifiable participant information are not included. See [`data/README.md`](data/README.md) and [`docs/Dataset_Documentation.md`](docs/Dataset_Documentation.md) for the schema and documentation.

---

## Software Requirements

Verified from [`package.json`](package.json):

* **Node.js** (with built-in `node --test` runner for unit tests)
* **Production Dependencies:** `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `@mediapipe/camera_utils` (`^0.3.1675466862`), `@mediapipe/face_mesh` (`^0.4.1633559619`), `recharts` (`^2.12.7`)
* **Dev Dependencies:** `vite` (`^5.4.0`), `@vitejs/plugin-react` (`^4.3.1`), `tailwindcss` (`^3.4.6`), `postcss` (`^8.4.39`), `autoprefixer` (`^10.4.19`)

---

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the analytics unit tests (in the original flat `src/` layout or with adjusted import paths):
   ```bash
   node --test src/analytics/attentionDrift.test.js src/analytics/attentionFusion.test.js src/analytics/blinkEvents.test.js
   ```
3. Launch the browser application (from the original application root containing `index.html` and `vite.config.js`):
   ```bash
   npm run dev
   ```

See [`docs/Execution_Instructions.md`](docs/Execution_Instructions.md) for details.

---

## Analysis and Reproducibility

* **Application Execution & Unit Tests:** The browser application modules and analytics unit tests (`attentionDrift.test.js`, `attentionFusion.test.js`, `blinkEvents.test.js`) are included in `src/` and documented in `docs/Execution_Instructions.md`.
* **Statistical Analysis & Figures:** The offline statistical analysis scripts (`paper_analytics/`) and generated outputs (`paper_outputs/` figures, tables, and statistical test CSVs) are not part of this repository (`analysis/` and `outputs/figures/`, `outputs/tables/`, `outputs/statistical_outputs/` are empty). This repository provides the application source code, technical validation reports (`outputs/validation_reports/`), and documentation required to understand the proposed framework, rather than automated end-to-end reproduction of the manuscript's statistical tables and figures. See [`docs/Reproducibility_Notes.md`](docs/Reproducibility_Notes.md).

---

## Known Limitations

1. **Single-Participant Pilot:** Only 1 participant and 1 short session (`41` samples, `206 s`).
2. **No Independent Ground Truth:** No external human-annotated attention labels or task-performance scores exist; `Low` attention has `0` observations.
3. **Gaze Distribution:** `12` of `41` samples were `Rejected` by frame-quality gates and `29` were `Up`, with `0` `Center` classifications (`gazeScore` `2.23–5.69`).
4. **Temporal Dependence:** Consecutive ~5-second rolling-window samples exhibit strong autocorrelation, violating i.i.d. assumptions of standard inferential tests.
5. **Incomplete Drift Horizons:** A `206 s` session covers only the 1-minute drift window; 5-minute and 15-minute windows are incomplete.
6. **Code-vs-Export Revision Gap:** The `2026-06-16` export predates subsequent fixes to head stability scaling (R1.5), blink fusion weighting (R1.6), drift window gating (R1.8), and cross-gap IBI rejection (R1.12).

---

## Ethics and Data Sharing

* All webcam processing runs client-side in the browser; **no raw webcam video or facial images are stored or included** in this repository.
* The individual session dataset is not distributed as part of this repository. The repository contains the implementation and documentation required to understand the proposed framework.

---

## Authors

**Affiliation:** Department of Information Technology, Sri Sivasubramaniya Nadar College of Engineering, Tamil Nadu 603110, India.

1. **Dhivya Bharkavi S.** *(Corresponding author: [dhivyabharkavi@ssn.edu.in](mailto:dhivyabharkavi@ssn.edu.in))* — ORCID: [0000-0002-4192-7975](https://orcid.org/0000-0002-4192-7975)
2. **Mohanavalli S.** — ORCID: [0000-0003-1104-1804](https://orcid.org/0000-0003-1104-1804)
3. **Santhoshkumar R.** — ORCID: [0009-0000-6304-4703](https://orcid.org/0009-0000-6304-4703)
4. **Smriti Sethu Narayanan** — ORCID: [0009-0003-9959-3482](https://orcid.org/0009-0003-9959-3482)
