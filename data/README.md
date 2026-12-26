# Dataset Access Notice

The pilot session dataset (`attention_session_20260616_233539.csv`, `attention_session_20260616_233542.json`, and its drift-corrected derivative `attention_session_20260616_233539_drift_corrected.csv`) is **currently withheld from public GitHub distribution**.

## Reason for Withholding

An audit of the project workspace did not locate a signed participant consent form or formal institutional ethics approval/exemption documentation authorizing public release. Even though the exported files contain no names, participant IDs, or webcam video/images, anonymisation alone does not establish permission for public sharing.

## Summary of the Withheld Pilot Session

* **Participants:** 1 (single live webcam session)
* **Observations:** 41 time-sampled rows (~5-second intervals, ~206 seconds total)
* **Attention-State Distribution:** `High = 14`, `Medium = 27`, `Low = 0`
* **Drift-Label Correction:** The original export recorded `Stable = 26`, `Improving = 12`, `Declining = 3` under pre-fix partial-window logic; the corrected local copy sets `attentionDriftTrend = Unavailable` because a 206-second recording cannot complete 5-minute (`60` samples) or 15-minute (`180` samples) drift windows.

See [`docs/Dataset_Documentation.md`](../docs/Dataset_Documentation.md) for the full 24-field schema, audit notes, and exclusion of unrelated benchmark datasets.
