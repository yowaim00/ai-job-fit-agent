# AI Job Fit Webhook API Contract

## Endpoint

`POST /webhook/ai-job-fit` (`Content-Type: application/json`)

## Request Body

```json
{
  "targetRole": "AI Automation Engineer",
  "experienceLevel": "Entry to Mid (0-2 yrs)",
  "jobDescription": "Optional target JD text",
  "resumeText": "Extracted plaintext resume (min 30 chars)"
}
```

## Success Response (`200 OK`)

```json
{
  "ok": true,
  "mode": "live_n8n",
  "targetRole": "AI Automation Engineer",
  "analyzedAt": "2026-11-28T10:21:06.315+05:30",
  "analysis": {
    "matchScore": 92,
    "verdict": "Strong Match",
    "candidateSummary": "...",
    "matchedSkills": ["n8n workflow automation", "Python scripting"],
    "missingOrWeakSkills": ["..."],
    "atsKeywordsToAdd": ["..."],
    "topRecommendations": [
      { "title": "...", "impact": "High", "action": "..." }
    ],
    "interviewReadinessNote": "..."
  }
}
```

## Validation Error (`400 Bad Request`)

Returns `{ "error": "validation_error", "message": "...", "details": {...}, "request_schema": {...} }`.
