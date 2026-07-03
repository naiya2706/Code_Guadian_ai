export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface Repository {
  id: string;
  name: string;
  owner: string;
  branch: string;
  description: string;
  createdAt: string;
  healthScore: number;
}

export interface RepoFile {
  path: string;
  content: string;
  language: string;
}

export type AgentRole = 'coordinator' | 'reviewer' | 'security' | 'bugfixer' | 'tester' | 'documenter';

export interface Agent {
  id: string;
  role: AgentRole;
  name: string;
  status: 'idle' | 'working' | 'analyzing' | 'testing' | 'offline';
  task?: string;
  avatar: string;
  color: string;
}

export interface TimelineStep {
  id: string;
  timestamp: string;
  agent: AgentRole;
  thought: string;
  toolUsed?: string;
  toolArgs?: string;
  output?: string;
  status: 'info' | 'success' | 'running' | 'warning' | 'error';
}

export interface FileDiff {
  originalPath: string;
  modifiedPath: string;
  originalContent: string;
  modifiedContent: string;
  diffText: string;
}

export interface BugReport {
  id: string;
  filePath: string;
  line?: number;
  severity: Severity;
  confidence: number; // 0 to 100
  category: 'bug' | 'security' | 'vulnerability' | 'performance' | 'smell' | 'documentation';
  explanation: string;
  suggestedFix: string;
  status: 'open' | 'patching' | 'fixed' | 'rejected';
}

export interface PullRequest {
  id: string;
  title: string;
  description: string;
  sourceBranch: string;
  targetBranch: string;
  riskAssessment: string;
  riskScore: number; // 0 to 100
  filesChanged: string[];
  testResults: {
    passed: boolean;
    total: number;
    details: string;
  };
  status: 'open' | 'merged' | 'rejected';
  createdAt: string;
  diffs?: FileDiff[];
}

export interface MemoryNode {
  id: string;
  type: 'function' | 'class' | 'api' | 'architecture' | 'fix' | 'security';
  name: string;
  filePath: string;
  summary: string;
  snippet: string;
  createdAt: string;
}

export interface DashboardMetrics {
  activeAgentsCount: number;
  runningTasksCount: number;
  repositoryHealth: number;
  openBugsCount: number;
  securityScore: number;
  technicalDebtScore: number;
  pullRequestsCount: number;
  testSuccessRate: number;
}
