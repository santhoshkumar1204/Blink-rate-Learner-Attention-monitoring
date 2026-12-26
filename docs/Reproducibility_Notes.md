# Reproducibility Notes

## 1. Missing Materials (Not Found in Project Workspace)

1. **Statistical Analysis Scripts (`03_Analysis_Scripts/`):**
   * Earlier documentation referenced a `paper_analytics/` Python package (`common.py`, `generate_figures.py`, `generate_tables.py`, `run_statistics.py`, `run_all.py`). These files are **not present** in the workspace.
2. **Generated Figures, Tables, and Statistical Outputs (`04_Results_and_Outputs/`):**
   * Earlier documentation referenced a `paper_outputs/` folder (`figures/`, `tables/`, `statistics/`). These files are **not present** in the workspace.
3. **Manuscript & Ethics/Consent Documents:**
   * No manuscript `.tex`/`.docx`/`.pdf` file and no IRB/ethics approval, exemption determination, or participant consent form were found in the workspace.

## 2. Known Data & Code Inconsistencies

1. **Incomplete Drift Windows in Original Export:**
   * The `2026-06-16` session lasted `206 s` (`41` samples). Only the 1-minute window (`12` samples) can be completed; 5-minute (`60` samples) and 15-minute (`180` samples) windows are incomplete.
   * The original export recorded `Stable = 26`, `Improving = 12`, `Declining = 3` under pre-fix code. Current `attentionDrift.js` marks incomplete windows and sessions `< 15 min` as `'Unavailable'`.
   * A separate corrected CSV (`attention_session_20260616_233539_drift_corrected.csv`) is provided in `02_Dataset/Anonymised_Dataset/`.
2. **Code Revisions Applied After the `2026-06-16` Recording:**
   * **R1.5 (`attentionFusion.js`):** `stabilityScore()` scaling factor was corrected from `200` to `2` so `headConfidence` responds progressively rather than collapsing to `70`.
   * **R1.6 (`attentionFusion.js`):** Redundant `attentionDriftScore` weighting was removed from `blinkAttentionScore()`.
   * **R1.8 (`attentionDrift.js`):** Window availability gating was added.
   * **R1.12 (`blinkEvents.js`, `useBlinkStats.js`, `useFaceMesh.js`):** Cross-gap IBI rejection (`> 20,000 ms` and post-interruption) was added.
   * Because the `2026-06-16` CSV/JSON was exported prior to these fixes, new recordings are required to empirically observe the updated `headConfidence`, `blinkScore`, and IBI rejection counts.
3. **Duplicate Columns:** `attentionScore` and `finalAttentionScore` in the 41-row export are identical (`r = 1.0`).
4. **Gaze Distribution:** The `2026-06-16` export has `29 Up`, `12 Rejected`, and `0 Center` classifications (`gazeScore` `2.23–5.69`), and no saved gaze calibration report.
5. **Temporal Autocorrelation & Single Participant:** All 41 observations come from 1 participant at ~5 s intervals over rolling windows (`60–300 s`), violating i.i.d. assumptions of standard inferential tests.

## 3. Reproducibility Assessment

* **Source Code & Unit Tests:** Reproducible (all 13 unit tests in `attentionDrift.test.js`, `attentionFusion.test.js`, and `blinkEvents.test.js` pass under `node --test`).
* **Paper Statistical Tables & Figures:** **Not directly reproducible from this repository alone** until the missing `paper_analytics/` scripts and `paper_outputs/` files are added by the authors.
