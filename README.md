# MCQ Hub AI — AI-Powered Exam & Study Generator

An interactive React 19 application that parses **PDF**, **PPTX**, and **TXT** study materials directly in the browser and synthesizes university-grade multiple-choice exams, flashcards, and interactive AI study sessions.

## Tech Stack
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Lucide React, Canvas Confetti
- **Document Processing:** `pdfjs-dist` (bundled local `.mjs` Web Worker), `JSZip` (client-side PPTX XML extraction)
- **AI Providers:** Google Gemini API, OpenAI ChatGPT API, and built-in fallback generative/exam bank engine

## Key Features
- **Client-Side Document Ingestion (`src/services/fileParser.js`):** Extracts text page-by-page from PDFs and slide-by-slide from PPTX XML archives in-browser with live progress indicators and automatic topic extraction.
- **Multi-Provider LLM Engine (`src/services/aiGenerator.js`):** Few-shot prompt engineering generates MCQs complete with slide-title citations, step-by-step explanations, and distractor analysis.
- **5 Study & Assessment Modes:**
  1. **Practice Mode** (immediate feedback + explanations)
  2. **Typeform Quiz Mode** (one-question-at-a-time keyboard-friendly flow)
  3. **Timed Exam Mode** (exam simulation & score breakdown)
  4. **Flashcards View** (active recall flip cards)
  5. **AI Chat View** (conversational review of generated questions)
- **Persistence & Multi-Format Export:** Saves test history in `localStorage` and exports question sets to **JSON**, **CSV**, **Plain Text**, or **Print-ready PDF**.

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. You can test immediately using the built-in sample documents or upload any `.pdf`, `.pptx`, or `.txt` file. Optionally add a Google Gemini or OpenAI API key via the **API Key** modal.
