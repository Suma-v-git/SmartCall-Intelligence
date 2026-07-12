# FitNova Sales Call Intelligence

FitNova Sales Call Intelligence is an AI-powered platform designed to analyze, score, and audit sales coaching calls. It replaces manual listening and spreadsheet scoring with automated transcription, AI-driven quality scoring, and compliance checking using Google's Gemini LLM.

## 🚀 Key Features

*   **Automated Transcription & Diarization:** Converts audio to text, separating the Advisor and Customer.
*   **6-Dimensional Quality Scoring:** AI automatically grades every call out of 100 on Greeting, Needs Discovery, Product Knowledge, Objection Handling, Compliance, and Trial Booking.
*   **Compliance Auditing:** Detects policy violations (e.g., Guaranteed Weight Loss, Medical Claims, Pressure Selling) with exact timestamps and quotes.
*   **Structured Call Summaries:** Extracts the Customer's Goal, Budget, Objections, Recommended Plan, and Next Steps automatically.
*   **Human-in-the-Loop Feedback:** Advisors can contest unfair compliance flags, which Team Leaders can then review and approve/reject, automatically recalculating scores.
*   **Role-Based Dashboards:** Distinct views for Directors (org-wide KPIs), Leaders (team rankings), and Advisors (personal performance).
*   **Interactive Audio Player:** Custom player with synchronized text-to-speech (TTS) playback and click-to-timestamp navigation.

## 🛠️ Technology Stack

*   **Frontend:** React 18, Vite, Custom SVG Charts, Vanilla CSS (Glassmorphism design system)
*   **Backend:** Node.js, Express.js
*   **Database:** JSON flat-file (development mock) / SQLite designed for PostgreSQL migration via Knex.js
*   **AI Integration:** Google Gemini 1.5 Flash (via `@google/genai` SDK)
*   **Audio Processing:** Multer (uploads), standard HTML5 Audio API

## 📋 Prerequisites

*   Node.js (v18 or higher recommended)
*   npm (v9 or higher)
*   A valid Google Gemini API Key

## ⚙️ Setup and Installation

1.  **Clone the repository and install dependencies:**
    ```bash
    npm install
    ```

2.  **Configure Environment Variables:**
    The application requires a Gemini API key. You can input this directly in the application UI (via the Settings gear icon in the top right), or create a `.env` file in the root directory:
    ```env
    GEMINI_API_KEY=your_api_key_here
    ```

3.  **Start the Development Server:**
    Run the application concurrently (starts both the Express backend on port 5000 and Vite frontend on port 3000):
    ```bash
    npm run dev
    ```

4.  **Access the Application:**
    Open your browser and navigate to `http://localhost:3000`.

## 🏗️ Architecture & Documentation

Comprehensive architectural decisions and edge cases are documented in the generated artifacts:
*   `database_design.md`: Full relational schema and PostgreSQL migration path.
*   `storage_architecture.md`: 6-layer pipeline from audio ingestion to dashboard delivery.
*   `pipeline_architecture.md`: End-to-End Mermaid flow diagram.
*   `edge_cases.md`: Handling for poor audio, Hinglish, PII masking, duplicate uploads, etc.
*   `automation_pipeline.md`: ROI and time-savings calculations (manual vs AI).

## 🧪 Testing

The application comes pre-seeded with rich mock data (`data/db.json`). You can interact with the dashboards, contest compliance flags, and play back mock calls using the browser's built-in Text-to-Speech engine without needing real audio files.
