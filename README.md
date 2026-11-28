# AI Job Fit & Resume Analyzer Agent

![Type](https://img.shields.io/badge/Classification-Interactive%20Portfolio%20Workflow-f59e0b?style=flat-square)
![Workflow](https://img.shields.io/badge/Engine-n8n%20Webhook%20%2B%20Gemini%203%20Flash-6366f1?style=flat-square)
![Client](https://img.shields.io/badge/Client-TypeScript%20%2B%20Browser%20File%20Streams-0ea5e9?style=flat-square)

An interactive webhook-driven AI role-fit evaluator designed for real visitors on the [Live Portfolio Lab](https://yowaim00.github.io/ai-automation-portfolio/?section=lab). Visitors upload or paste a resume, specify a target role or job description, and receive structured match scoring without storing resumes on a server.

## Business Problem

Candidates and hiring managers often struggle to see concrete skill alignment gaps quickly without pasting private resumes into opaque third-party trackers.

## Solution Architecture

```mermaid
flowchart LR
  U["Browser: Upload .txt/.md/.docx/.pdf or Paste Text"] --> WH["n8n Webhook POST /webhook/ai-job-fit"]
  WH --> VAL{"Set IIFE Bounds & Type Guard"}
  VAL -- "Invalid" --> R400["Respond 400 validation_error"]
  VAL -- "Valid" --> AI["Gemini 3 Flash + Structured Output Parser (autoFix)"]
  AI -- "onError" --> R502["Respond 502 upstream_error"]
  AI --> R200["Respond 200 Typed Fit Report JSON"]
```

## Features

- **Zero-Storage Browser Parsing (`src/utils/resumeParser.ts`):** Uses native browser `DecompressionStream` APIs to extract text locally from `.docx`, `.txt`, `.md`, and text-stream `.pdf` uploads without external upload servers.
- **Anti-Hallucination Prompt & Schema:** Enforces strict JSON output (`matchScore` 0–100, `verdict`, `matchedSkills`, `missingOrWeakSkills`, `atsKeywordsToAdd`, prioritized `topRecommendations`) grounded only in provided resume text.
- **400 / 502 Contract + AutoFix:** Rejects undersized or malformed requests in <5ms before calling Gemini, retries transient errors 3x, and attaches shared Error Trigger handling.

## Screenshot

![Live AI Job Fit Sandbox](./screenshots/job-fit-live-lab.png)

## Setup Instructions

1. Import `workflows/ai-job-fit-analyzer.json` into n8n.
2. Bind your Google Gemini API credential and attach your Error Trigger workflow ID if desired.
3. Publish the workflow to expose `POST /webhook/ai-job-fit`.
4. See `docs/API_CONTRACT.md` for full request/response schemas and `src/utils/automationClient.ts` for client integration + offline simulation fallback.

## Known Limitations

- Image-only scanned PDFs (no embedded text streams) cannot be parsed purely via client JS and prompt users to paste resume text or upload `.docx`/`.txt`.
