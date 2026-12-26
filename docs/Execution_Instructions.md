# Execution Instructions

## 1. Running the Unit Tests (Analytics Modules)

The analytics unit tests use the Node.js built-in test runner (`node --test`) and ES modules (`"type": "module"`).

From the original project root (where `package.json` resides), run:

```bash
node --test src/analytics/attentionDrift.test.js src/analytics/attentionFusion.test.js src/analytics/blinkEvents.test.js
```

> **Note:** If running tests from inside `Research_Materials_Multimodal_Attention_Estimation/01_Source_Code/`, note that the original relative import paths (e.g. `../analytics/...`) were preserved unchanged to avoid modifying original source files.

## 2. Running the Browser Application (Data Collection)

From the original project root:

```bash
npm install
npm run dev      # Starts Vite dev server (default http://localhost:5173)
npm run build    # Builds production bundle into dist/
```

1. Allow webcam access when prompted by the browser.
2. (Optional) Open the Gaze Debug Panel and run the 5-target guided calibration (`Center`, `Left`, `Right`, `Up`, `Down`, 5 seconds each).
3. In the **Temporary Attention Fusion Debug** panel, click **Start Recording** to sample metrics every 5 seconds, **Stop Recording** when finished, and **Export CSV** / **Export JSON** to download session files.

## 3. Reproducing Statistical Analyses & Paper Figures

* **Current Limitation:** The offline Python analysis scripts (`paper_analytics/`) and generated outputs (`paper_outputs/`) were **not found** in the project workspace.
* Consequently, automated end-to-end reproduction of the paper's tables and figures cannot be executed from this repository without obtaining those scripts from the authors.
