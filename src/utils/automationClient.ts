import type { JobFitAnalysis, JobFitResponse, MailPilotResult } from '../types/portfolio';

export const DEFAULT_JOB_FIT_URL =
  import.meta.env.VITE_JOB_FIT_WEBHOOK_URL || 'http://localhost:5678/webhook/ai-job-fit';
export const DEFAULT_MAILPILOT_URL =
  import.meta.env.VITE_MAILPILOT_WEBHOOK_URL || 'http://localhost:5678/webhook/ai-form';

const ROLE_TAXONOMY: Record<string, string[]> = {
  'ai automation engineer': [
    'n8n',
    'webhooks',
    'rest api',
    'python',
    'javascript',
    'llm',
    'gemini',
    'structured output',
    'error handling',
    'google sheets',
    'crm',
    'playwright',
    'docker',
    'sql',
  ],
  'n8n workflow developer': [
    'n8n',
    'webhooks',
    'json',
    'oauth2',
    'error trigger',
    'retry',
    'ai agent',
    'google sheets',
    'gmail',
    'http request',
    'javascript',
  ],
  'operations data & automation analyst': [
    'python',
    'sql',
    'pandas',
    'power bi',
    'excel',
    'google sheets',
    'crm',
    'kpi',
    'apps script',
    'playwright',
    'reporting',
  ],
};

function tokenizeSkills(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+.#-]+/)
    .filter((token) => token.length >= 2);
}

export function simulateJobFitClientSide(params: {
  targetRole: string;
  experienceLevel: string;
  jobDescription: string;
  resumeText: string;
}): JobFitResponse {
  const resumeLower = params.resumeText.toLowerCase();
  const jdLower = params.jobDescription.toLowerCase();
  const roleKey = Object.keys(ROLE_TAXONOMY).find((k) =>
    params.targetRole.toLowerCase().includes(k.split(' ')[0]),
  );

  const baselineKeywords = roleKey
    ? ROLE_TAXONOMY[roleKey]
    : ['python', 'api', 'automation', 'sql', 'javascript', 'n8n', 'webhooks', 'git', 'docker', 'testing'];

  const jdTokens = Array.from(new Set(tokenizeSkills(jdLower))).filter((t) =>
    ['n8n', 'python', 'javascript', 'typescript', 'react', 'docker', 'sql', 'playwright', 'api', 'apis', 'webhooks', 'gemini', 'llm', 'crm', 'powerbi', 'pandas', 'fastapi', 'express', 'oauth', 'git'].includes(t),
  );

  const benchmarkSet = Array.from(new Set([...baselineKeywords, ...jdTokens]));
  const matched = benchmarkSet.filter((kw) => resumeLower.includes(kw));
  const missing = benchmarkSet.filter((kw) => !resumeLower.includes(kw));

  const ratio = benchmarkSet.length > 0 ? matched.length / benchmarkSet.length : 0.5;
  const matchScore = Math.max(28, Math.min(96, Math.round(35 + ratio * 61)));

  let verdict: JobFitAnalysis['verdict'] = 'Low Alignment';
  if (matchScore >= 80) verdict = 'Strong Match';
  else if (matchScore >= 62) verdict = 'Solid Potential';
  else if (matchScore >= 44) verdict = 'Partial Fit';

  const analysis: JobFitAnalysis = {
    matchScore,
    verdict,
    candidateSummary: `Simulated benchmark (local n8n offline): detected ${matched.length} of ${benchmarkSet.length} core capabilities for "${params.targetRole}" in the provided resume text.`,
    matchedSkills: matched.slice(0, 8),
    missingOrWeakSkills: missing.slice(0, 6),
    atsKeywordsToAdd: missing.slice(0, 5),
    topRecommendations: [
      {
        title: 'Connect Live n8n Gemini Webhook for Full Semantic Critique',
        impact: 'High',
        action:
          'You are viewing client-side deterministic fallback because localhost:5678 is unreachable from this browser session. Run n8n locally to trigger live Gemini 3 Flash structured evaluation.',
      },
      {
        title: 'Quantify Reliability & Error Handling',
        impact: 'Medium',
        action: missing.length
          ? `Add explicit evidence for ${missing.slice(0, 3).join(', ')} alongside concrete workflow outcomes.`
          : 'Document webhook retry strategies and schema validation guardrails in bullet points.',
      },
    ],
    interviewReadinessNote:
      'Deterministic fallback benchmark completed cleanly; enable local n8n webhook for full LLM contextual review.',
  };

  return {
    ok: true,
    mode: 'simulated_demo',
    targetRole: params.targetRole,
    analyzedAt: new Date().toISOString(),
    analysis,
  };
}

export async function runJobFitAnalysis(
  params: {
    targetRole: string;
    experienceLevel: string;
    jobDescription: string;
    resumeText: string;
  },
  endpointUrl: string,
  preferDemoOnly: boolean,
): Promise<JobFitResponse> {
  if (preferDemoOnly) {
    return simulateJobFitClientSide(params);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload?.message || `Webhook returned HTTP ${res.status}`);
    }
    return payload as JobFitResponse;
  } catch (err) {
    const isNetworkOrTimeout =
      err instanceof TypeError || (err instanceof DOMException && err.name === 'AbortError');
    if (isNetworkOrTimeout) {
      return simulateJobFitClientSide(params);
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export function simulateMailPilotTriage(params: {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}): MailPilotResult {
  const combined = `${params.subject} ${params.message}`.toLowerCase();
  const isUrgent = /(urgent|asap|outage|down|broken|blocker|critical|immediately|emergency)/.test(combined);
  let category = 'Inquiry';
  if (/(price|pricing|enterprise|quote|demo|plan|onboarding)/.test(combined)) category = 'Sales';
  else if (/(invoice|billing|payment|refund|charge)/.test(combined)) category = 'Billing';
  else if (/(partner|collab|integration|agency)/.test(combined)) category = 'Partnership';
  else if (/(bug|error|broken|outage|fail|issue|support)/.test(combined) || isUrgent) category = 'Support';

  const priority = isUrgent ? 'High' : category === 'Sales' ? 'Medium' : 'Low';
  return {
    ok: true,
    mode: 'simulated_demo',
    status: 'processed',
    duplicatePolicy: 'upsert_by_email',
    urgentAlertTriggered: priority === 'High',
    processedAt: new Date().toISOString(),
    lead: {
      name: params.name.trim(),
      email: params.email.trim().toLowerCase(),
      company: params.company.trim() || 'Independent',
      subject: params.subject.trim(),
      priority,
      status: priority === 'High' ? 'escalated' : 'new',
      category,
      reason: `Simulated deterministic triage (local n8n offline): matched ${category.toLowerCase()} signals with ${priority.toLowerCase()} urgency cues.`,
      recommendedAction:
        priority === 'High'
          ? 'Trigger immediate urgent alert branch and assign technical owner within 1 hour.'
          : 'Log/upsert lead by email and dispatch standard acknowledgment.',
    },
  };
}

export async function runMailPilotTriage(
  params: {
    name: string;
    email: string;
    company: string;
    subject: string;
    message: string;
  },
  endpointUrl: string,
  preferDemoOnly: boolean,
): Promise<MailPilotResult> {
  if (preferDemoOnly) {
    return simulateMailPilotTriage(params);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload?.message || `Webhook returned HTTP ${res.status}`);
    }
    if (payload?.lead) {
      return payload as MailPilotResult;
    }
    return simulateMailPilotTriage(params);
  } catch (err) {
    const isNetworkOrTimeout =
      err instanceof TypeError || (err instanceof DOMException && err.name === 'AbortError');
    if (isNetworkOrTimeout) {
      return simulateMailPilotTriage(params);
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}
