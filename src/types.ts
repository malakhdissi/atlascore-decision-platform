/**
 * ATLASCORE :: BEHAVIORAL OPERATING SYSTEM
 * Strategic clarity, discipline, and execution excellence.
 */

export type Importance = 1 | 2 | 3 | 4; 
export type Urgency = 1 | 2 | 3 | 4;

export type EntityType = 'goal' | 'project' | 'idea';

export interface Entity {
  id: string;
  title: string;
  description: string;
  createdAt: number;
}

export interface Goal extends Entity {
  importance: Importance;
}

export interface Project extends Entity {
  linkedGoalId: string | null;
  importance: Importance;
  urgency: Urgency;
  effort: number; // 1-10
  impact: number; // 1-10
  roiScore: number;
  status: 'active' | 'completed' | 'on-hold';
  completedAt?: number;
}

export interface Idea extends Entity {
  linkedProjectId: string | null;
  linkedGoalId: string | null;
  importance: Importance;
  urgency: Urgency;
}

export type InsightSeverity = 'low' | 'medium' | 'high';
export type InsightType = 'orphan' | 'imbalance' | 'opportunity' | 'warning' | 'discipline' | 'advice';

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
  conditionType: 'linking' | 'focus_score' | 'roi_high' | 'cleanup' | 'streak' | 'completion' | 'sessions';
  status: 'locked' | 'active' | 'completed';
  completedAt?: number;
  xpGranted: boolean;
  progress?: {
    current: number;
    target: number;
    label: string;
  };
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'execution' | 'strategy' | 'discipline' | 'clarity';
  unlockedAt: number | null;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Friend {
  id: string;
  name: string;
  username: string;
  photoURL?: string;
  strategicScore: number;
  streak: number;
  level: number;
  status: 'online' | 'offline' | 'focused';
  lastActive: number;
}

export interface FriendRequest {
  id: string;
  fromId: string;
  fromName: string;
  fromPhoto?: string;
  timestamp: number;
}

export interface WeeklyReport {
  weekStarting: number;
  strategicScoreAvg: number;
  topPerformingProject: string | null;
  consistencyRating: number;
  disciplineDelta: number;
  coachInsight: string;
  badgesEarned: string[];
}

export interface StrategicScores {
  coherenceScore: number;
  roiScore: number;
  disciplineScore: number;
  focusScore: number;
  globalScore: number;
  strategicScore: number; // The master behavioral score
}

export interface MetricExplanation {
  title: string;
  value: number;
  unit?: string;
  tooltip: string;
  formula: string;
  factors: string[];
  suggestions: string[];
  trendMeaning: {
    increasing: string;
    decreasing: string;
    stable: string;
  };
}

export interface UserProgress extends StrategicScores {
  xp: number;
  level: number;
  prestige: number;
  streak: number;
  lastActiveDate: number;
  welcomeRewardClaimed?: boolean;
  completedActions: Record<string, number>; // Action counts for anti-spam
}

export interface ScoreSnapshot extends StrategicScores {
  timestamp: number;
  reason?: string;
  significantChange?: boolean;
}

export type User = {
  id: string;
  name: string;
  username?: string;
  email?: string;
  photoURL?: string;
  provider: 'google' | 'linkedin' | 'github' | 'guest';
  isNewUser?: boolean;
} | null;

export type HistoryAction = {
  type: 'delete' | 'edit' | 'create';
  entityType: EntityType;
  data: any;
  timestamp: number;
} | null;

export interface AppState {
  user: User;
  goals: Goal[];
  projects: Project[];
  ideas: Idea[];
  insights: Insight[];
  challenges: Challenge[];
  progress: UserProgress;
  progression: ScoreSnapshot[];
  friends: Friend[];
  friendRequests: FriendRequest[];
  badges: Badge[];
  weeklyReports: WeeklyReport[];
}
