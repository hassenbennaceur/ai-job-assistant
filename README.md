# AI Job Assistant
<img width="1413" height="743" alt="Screenshot from 2026-12-28 15-00-15" src="https://github.com/user-attachments/assets/304d3ddc-ab96-43ab-abb2-54f5e7a98e36" />

Upload your CV, paste a job description, and see how well they match: a score,
the requirements you meet (with evidence from your CV) and the ones you miss.

> Status: work in progress. CV matching works; cover letter generation is planned.
> The project started from course exercises.

## How it works

1. The backend extracts the text from your CV (PDF or DOCX).
2. An LLM lists the job's requirements and checks each one against the CV.
3. Python computes the score. Required skills count twice as much as
   nice-to-have ones.

```
React (Vite) -> FastAPI -> LangGraph: analyze -> compute_score
                                |
                          Groq (openai/gpt-oss-120b)
```

## Tech stack

- **Backend:** Python, FastAPI, LangGraph, LangChain, Pydantic, pdfplumber, python-docx
- **Frontend:** React, TypeScript, Vite

## Getting started

### Requirements

- Python 3.10+
- Node.js 20.19+ or 22.12+
- A [Groq API key](https://console.groq.com/keys)

### 1. Clone

```bash
git clone https://github.com/hassenbennaceur/ai-job-assistant.git
cd ai-job-assistant
```

### 2. Backend

```bash
cp .env.example backend/.env     # then add your GROQ_API_KEY to backend/.env
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows Git Bash: source .venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs on http://127.0.0.1:8000, with interactive docs at `/docs`.

### 3. Frontend

In a second terminal, from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown (usually http://localhost:5173).

## API

`POST /match` (multipart form data)

| Field      | Type | Description          |
|------------|------|----------------------|
| `cv`       | file | CV in PDF or DOCX    |
| `job_text` | text | Full job description |

Response:

```json
{
  "score": 67,
  "missing": ["AWS"],
  "requirements": [
    { "skill": "Python", "required": true, "met": true, "evidence": "..." },
    { "skill": "AWS", "required": false, "met": false, "evidence": "" }
  ]
}
```

## Tests

From `backend/`, with the virtual environment active:

```bash
python -m pytest
```

## Privacy

The text of your CV and the job description is sent to Groq for analysis.
The app itself does not save them to a database.

## Roadmap

- [ ] Cover letter generation
- [ ] Evaluation set for matching quality
- [ ] Docker setup
- [ ] Live demo
