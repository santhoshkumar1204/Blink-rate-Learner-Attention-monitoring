# Software Requirements

All dependencies listed below are taken directly from `package.json` in the original project. No library versions have been invented.

## 1. Runtime Environment

* **Node.js:** Required for Vite build/dev server and built-in unit test runner (`node --test`).
* **Modern Web Browser:** Required for `MediaPipe FaceMesh` WebAssembly execution and webcam (`getUserMedia`) access.

## 2. JavaScript / Frontend Dependencies (`package.json`)

### Production Dependencies
* `react`: `^18.3.1`
* `react-dom`: `^18.3.1`
* `@mediapipe/camera_utils`: `^0.3.1675466862`
* `@mediapipe/face_mesh`: `^0.4.1633559619`
* `recharts`: `^2.12.7`

### Development & Build Dependencies
* `vite`: `^5.4.0`
* `@vitejs/plugin-react`: `^4.3.1`
* `tailwindcss`: `^3.4.6`
* `postcss`: `^8.4.39`
* `autoprefixer`: `^10.4.19`

## 3. Offline Statistical Analysis Requirements

* **Status:** The Python `paper_analytics/` scripts were **not found** in the project workspace, and no `requirements.txt` exists for the multimodal attention application. Therefore, Python package requirements for the missing statistical scripts cannot be verified from the workspace.
