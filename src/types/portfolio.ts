export type ProjectBadgeType = 'production' | 'prototype';

export type ProjectCategory = 'n8n-ai' | 'ops-crm' | 'python-pipelines';

export interface ArchNode {
  id: string;
  label: string;
  role: string;
  kind: 'trigger' | 'validation' | 'ai' | 'storage' | 'action' | 'error';
  x: number;
  y: number;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
  variant?: 'default' | 'error' | 'conditional';
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  badgeType: ProjectBadgeType;
  badgeLabel: string;
  category: ProjectCategory;
  repoName: string;
  repoUrl: string;
  tagline: string;
  summary: string;
  problemStatement: string;
  solutionSummary: string;
  stack: string[];
  integrations: string[];
  workflowSteps: { title: string; detail: string }[];
  aiDecisionLogic: string[];
  errorHandling: string[];
  challengesSolved: string[];
  lessonsLearned: string[];
  limitations: string[];
  architectureNodes: ArchNode[];
  architectureEdges: ArchEdge[];
  mermaidDiagram: string;
  screenshots: ProjectScreenshot[];
  highlightStats: { label: string; value: string }[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  scopeNote?: string;
  bullets: string[];
  stack: string[];
}

export interface SkillGroup {
  title: string;
  subtitle: string;
  items: string[];
}

export interface JobFitRecommendation {
  title: string;
  impact: 'High' | 'Medium';
  action: string;
}

export interface JobFitAnalysis {
  matchScore: number;
  verdict: 'Strong Match' | 'Solid Potential' | 'Partial Fit' | 'Low Alignment';
  candidateSummary: string;
  matchedSkills: string[];
  missingOrWeakSkills: string[];
  atsKeywordsToAdd: string[];
  topRecommendations: JobFitRecommendation[];
  interviewReadinessNote: string;
}

export interface JobFitResponse {
  ok: boolean;
  mode: 'live_n8n' | 'simulated_demo';
  targetRole: string;
  analyzedAt: string;
  analysis: JobFitAnalysis;
}

export interface MailPilotResult {
  ok: boolean;
  mode: 'live_n8n' | 'simulated_demo';
  status: string;
  duplicatePolicy: string;
  urgentAlertTriggered: boolean;
  processedAt: string;
  lead: {
    name: string;
    email: string;
    company: string;
    subject: string;
    priority: 'High' | 'Medium' | 'Low';
    status: string;
    category: string;
    reason: string;
    recommendedAction: string;
  };
}
