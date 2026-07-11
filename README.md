# 🎸 NeuroChord — Real-Time Guitar Articulation Classifier & Visual Analytics

NeuroChord is an end-to-end software system designed to automatically classify electric guitar articulation techniques in real time. The application seamlessly combines digital signal processing (**DSP**), machine learning (**Random Forest**), and an interactive visual analytics dashboard (**Explainable AI**).

The system successfully classifies three fundamental guitar playing styles:
*   **Fingerstyle** (fingerpicked playing)
*   **Picked** (standard flatpick/plectrum striking)
*   **Palm Muting** (muting the strings with the edge of the picking hand palm)

---

## 🛠️ System Architecture & Tech Stack

The project is engineered using a decoupled client-server architecture, completely isolating the presentation layer (Frontend) from the heavy computational pipelines (Backend).

*   **Backend (ML Microservice):** 
    *   **FastAPI** — High-performance, asynchronous Python web framework.
    *   **Librosa** — Feature extraction library utilized for low-level audio analysis (13 MFCCs, RMS Energy, and Zero Crossing Rate).
    *   **Scikit-learn / Joblib** — Data normalization (`StandardScaler`) and live inference using an optimized Random Forest Classifier.
*   **Frontend (Operator Dashboard):**
    *   **Next.js (React)** — Reactive UI engine utilizing the App Router architecture (`use client`).
    *   **Tailwind CSS** — Utility-first utility styling providing a clean, dark-mode ready interface.
    *   **Recharts** — Declarative React charting library for mapping JSON endpoints directly into interactive visual objects.

---

## 📊 Visual Analytics & XAI Paradigm

To adhere to data transparency guidelines, the dashboard contains dedicated telemetry modules built to support system explainability:
1.  **Audio Classifier:** Diskless inference pipeline. The uploaded `.wav` file is streamed directly into memory, and the model evaluates the file, returning the class alongside a calculated **Confidence Score**.
2.  **Training Dataset Structure:** A donut chart representing class balance alongside a bar chart illustrating the distribution of the *Zero Crossing Rate* (ZCR), visually proving the physical separability of the techniques.
3.  **RMS vs ZCR Correlation:** A 2D scatter plot demonstrating how audio feature samples naturally group into distinct geometric clusters.
4.  **MFCC Scale Distribution:** An amplitude range area chart highlighting the vast variance in raw feature scales, providing the direct architectural justification for applying feature scaling via `StandardScaler`.
5.  **Live Monitor:** Real-time tracking of the model's confidence trend line. It enables immediate detection of semantic anomalies (e.g., uploading unhandled techniques like *string bending* or *slides* drops the confidence score to ~40%, immediately alerting the system operator).

---

## 🚀 Getting Started

### 1. Backend Setup (FastAPI)
Requires Python 3.10 or newer.

```bash
cd backend
# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the live server
uvicorn main:app --reload