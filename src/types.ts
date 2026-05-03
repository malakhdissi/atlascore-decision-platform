export type Importance = 1 | 2 | 3 | 4; // 1: Low, 4: Critical
export type Urgency = 1 | 2 | 3 | 4;    // 1: Low, 4: Immediate

export interface Goal {
  id: string;
  title: string;
  description: string;
  importance: Importance;
  createdAt: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  linkedGoalId: string | null;
  importance: Importance;
  urgency: Urgency;
  effort: number; // 1-10
  impact: number; // 1-10
  roiScore: number;
  createdAt: number;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  linkedProjectId: string | null;
  linkedGoalId: string | null;
  importance: Importance;
  urgency: Urgency;
  createdAt: number;
}

export type InsightSeverity = 'low' | 'medium' | 'high';
export type InsightType = 'orphan' | 'imbalance' | 'opportunity' | 'warning';

export interface Insight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  severity: InsightSeverity;
  generatedAt: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  conditionType: 'linking' | 'focus_score' | 'roi_high' | 'cleanup';
  status: 'locked' | 'active' | 'completed';
  completedAt?: number;
  xpGranted: boolean;
  progress?: {
    current: number;
    target: number;
    label: string;
  };
}

export type User = {
  id: string;
  name: string;
  email?: string;
  photoURL?: string;
  provider: 'google' | 'linkedin' | 'github' | 'guest';
  isNewUser?: boolean;
} | null;

export type HistoryAction = {
  type: 'delete' | 'edit';
  entityType: 'goal' | 'project' | 'idea';
  data: any; // Previous state of the entity
  timestamp: number;
} | null;

export interface StrategicScores {
  coherenceScore: number;
  roiScore: number;
  disciplineScore: number;
  focusScore: number;
  globalScore: number;
}

export interface UserProgress extends StrategicScores {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate?: number;
  welcomeRewardClaimed?: boolean;
}

export interface ScoreSnapshot {
  timestamp: number;
  globalScore: number;
  coherenceScore: number;
  roiScore: number;
  focusScore: number;
}

export interface AppState {
  user: User;
  goals: Goal[];
  projects: Project[];
  ideas: Idea[];
  insights: Insight[];
  challenges: Challenge[];
  progress: UserProgress;
  progression: ScoreSnapshot[];
}
