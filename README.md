# CareerPilot

CareerPilot is a privacy-conscious job search and application assistant. It helps a candidate compare roles against a master resume, understand why a position is a match, and create truthful first drafts of a tailored resume and cover letter.

## Features

- Upload a resume as PDF, DOCX, TXT, or Markdown
- Extract resume text directly in the browser
- Rank sample roles using evidence from the resume
- Show matched strengths and skills to review
- Generate a tailored resume draft
- Generate a personalized cover letter draft
- Keep resume contents local to the browser
- Responsive interface for desktop and mobile

## Responsible design

CareerPilot treats the uploaded resume as the source of truth. It warns candidates before adding requirements that do not appear in their resume and does not automatically submit applications.

This portfolio version uses a curated sample job feed. A production version could connect to approved job APIs and an AI service while retaining human review before submission.

## Technology

- React
- TypeScript
- Vite
- PDF.js for PDF text extraction
- Mammoth for DOCX text extraction
- Lucide icons

## Run locally

```bash
npm install
npm run dev
```

Open the local address printed in the terminal, usually `http://localhost:5173`.

## Build

```bash
npm run build
```

## Privacy

Uploaded resumes are processed locally in the browser in this version. Do not commit resumes, environment files, API keys, or other personal data to the repository.

## Roadmap

- Connect approved job listing APIs
- Add secure user accounts and saved applications
- Add AI-assisted editing with explicit factuality checks
- Export tailored documents to DOCX and PDF
- Add application tracking and status reminders
