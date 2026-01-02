export interface ActivityLog {
  timestamp: Date;
  app: string;
  title: string;
  duration: number; // in seconds
  type: 'app' | 'git' | 'screenshot';
  metadata?: Record<string, any>;
}

export interface GitActivity {
  timestamp: Date;
  repo: string;
  commits: GitCommit[];
  branches: string[];
  filesChanged: string[];
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: Date;
  filesChanged: number;
}

export interface ScreenshotAnalysis {
  timestamp: Date;
  context: string;
  confidence: number;
}

export interface WorkSession {
  date: string;
  activities: ActivityLog[];
  gitActivities: GitActivity[];
  totalWorkTime: number; // in minutes
}

export interface WorkSummary {
  date: string;
  completed: string[];
  inProgress: string[];
  blockers: string[];
  toolsUsed: string[];
  planForTomorrow: string[];
  totalWorkTime: number;
}



