# ResumeIQ — AI-Powered Resume Analyzer

> Built for **MLH HackDays 3.0** · Developer: **Muzammil Khan**

ResumeIQ is a glassmorphic web app that analyzes your resume against a job description using **Google Gemini**, gives you a match score, missing skills with learning resources, improvement suggestions, project ideas, a tailored cover letter, and interview questions.

---

## ✨ Features

### 📝 Input
- **Resume input** — paste text **or upload a PDF / TXT / MD file** (client-side parsing, file never leaves your browser).
- **Job Description input** — paste the target role.
- **Load Sample Data** — one click to fill both fields with demo data.
- **Clear Text** — reset both boxes instantly.
- **Live character counts** per field.

### 🤖 AI Analysis (`/api/analyze`)
- **Job Match Score** — animated circular progress ring (red → amber → green).
- **Strengths** — green-tinted glass card.
- **Missing Skills & Gaps** — each skill with a **priority tag** (High = red, Medium = amber, Low = green) and a **learning resource** suggestion.
- **Improvement Suggestions** and **Project Ideas**.

### 💌 Cover Letter (`/api/cover-letter`)
- AI-written 180–220 word cover letter.
- **Copy to Clipboard** button with "Copied!" feedback.
- Auto-generated disclaimer footer.

### 🎤 Interview Questions (`/api/interview-questions`)
- **Technical**, **Behavioral**, and **Gap-Probing** questions generated from your resume + JD.

### 🎨 UX / Design
- **Glassmorphism UI** — frosted glass cards, backdrop blur, soft shadows, animated floating background spheres.
- Pastel gradient background (peach → lavender → pink).
- **Framer Motion** animations on load, tabs, list items, and the match-score ring.
- **Orange accent** (`#ff5e00`) for primary buttons and active states.
- **Fully responsive** (mobile-first).
- Error toasts for empty inputs / API failures.

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, lucide-react |
| Backend | Node.js, Express, CORS, dotenv |
| AI | Google Gemini (`@google/generative-ai`) · `gemini-3.5-flash` |
| PDF parsing | `pdfjs-dist` (Mozilla) — client-side |

---

## 📁 Project Structure

```
RESUME-IQ/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── .env / .env.example
│
├── server/                     # Backend (Express)
│   ├── index.js                # Entry point, CORS, routes, error handler
│   ├── routes/
│   │   ├── analyze.js          # POST /api/analyze
│   │   ├── coverLetter.js      # POST /api/cover-letter
│   │   └── interview.js        # POST /api/interview-questions
│   ├── services/
│   │   └── geminiService.js    # Gemini client + JSON cleaning/normalization
│   ├── prompts/
│   │   └── index.js            # Prompt templates
│   └── utils/
│       └── validate.js         # Input validation (min 50 chars)
│
└── src/                        # Frontend (React)
    ├── App.jsx
    ├── index.css               # Tailwind + glassmorphism utilities
    ├── main.jsx
    ├── components/
    │   ├── Header.jsx
    │   ├── InputPanel.jsx
    │   ├── ResumeUpload.jsx    # PDF/TXT upload + drag-drop
    │   ├── ResultsSection.jsx  # Tabs
    │   ├── AnalysisTab.jsx
    │   ├── MatchScore.jsx
    │   ├── CoverLetterTab.jsx
    │   ├── InterviewTab.jsx
    │   ├── Background.jsx      # Floating animated spheres
    │   ├── Footer.jsx
    │   ├── Toast.jsx
    │   └── Spinner.jsx
    ├── data/
    │   └── sampleData.js
    └── utils/
        └── pdf.js              # pdfjs-dist wrapper
```

---

## 🚀 Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and add your **Google Gemini API key**:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env
```

Then edit `.env`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash
```

> Get a free key from **https://aistudio.google.com/app/apikey**

### 3. Run the servers

Open **two terminals** in the project root:

**Terminal 1 — Backend** (Express, port 5000):

```bash
npm run server
```

For auto-reload on code changes:

```bash
npm run server:dev
```

**Terminal 2 — Frontend** (Vite, port 5173):

```bash
npm run dev
```

Then open **http://localhost:5173** in your browser.

### 4. Build for production

```bash
npm run build
npm run preview
```

---

## 🔌 API Endpoints

All endpoints accept `POST` with JSON body `{ "resume": "...", "job_description": "..." }`
(note: the frontend also sends `jobDescription` — the backend accepts both).

| Method | Endpoint | Response |
|---|---|---|
| `GET` | `/api/health` | `{ status: "ok", model: "gemini-3.5-flash" }` |
| `POST` | `/api/analyze` | `{ match_score, strengths, missing_skills[], improvement_suggestions, project_ideas }` |
| `POST` | `/api/cover-letter` | `{ cover_letter: "..." }` |
| `POST` | `/api/interview-questions` | `{ technical[], behavioral[], gap_probing[] }` |

### Validation
- `resume` and `job_description` must each be **at least 50 characters** → otherwise `400`.
- Missing/invalid API key → `500` with a clear message.

---

## 📝 License

Hackathon project — for demonstration purposes.

---

**Developer: Muzammil Khan** · Built for MLH HackDays 3.0
