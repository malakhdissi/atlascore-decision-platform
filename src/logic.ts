import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider, OAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { AppState, Project, Insight, ScoreSnapshot, Challenge, StrategicScores } from './types';

// 1. FIREBASE CONFIG
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();
export const linkedinProvider = new OAuthProvider('linkedin.com');

// 2. BASIC CALCULATIONS
export const calculateROI = (impact: number, effort: number): number => {
  if (effort === 0) return impact;
  return Number((impact / effort).toFixed(2));
};

// 3. STRATEGIC INSIGHTS
export const generateInsights = (state: AppState): Insight[] => {
  const insights: Insight[] = [];

  const isolatedIdeas = state.ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId);
  if (isolatedIdeas.length > 3) {
    insights.push({
      id: 'insight-isolated-ideas',
      type: 'orphan',
      title: 'Brain Overload',
      description: `You have ${isolatedIdeas.length} isolated ideas. Without links, they're just noise.`,
      severity: 'medium',
      generatedAt: Date.now()
    });
  }

  const orphanProjects = state.projects.filter(p => !p.linkedGoalId);
  if (orphanProjects.length > 0) {
    insights.push({
      id: 'insight-orphan-projects',
      type: 'imbalance',
      title: 'Aimless Projects',
      description: `${orphanProjects.length} projects are not linked to any goal. Why are you doing them?`,
      severity: 'high',
      generatedAt: Date.now()
    });
  }

  const urgentElements = [...state.projects, ...state.ideas].filter(e => e.urgency >= 3);
  if (urgentElements.length > 5) {
    insights.push({
      id: 'insight-survival-mode',
      type: 'warning',
      title: 'Survival Mode Detected',
      description: 'Too many urgent items. Prioritize the important over the urgent.',
      severity: 'high',
      generatedAt: Date.now()
    });
  }

  return insights;
};

// 4. PROGRESS & SCORING
export const calculateStrategicScores = (state: AppState): StrategicScores => {
  const { goals, projects, ideas } = state;

  const totalElements = projects.length + ideas.length || 1;
  const linkedProjects = projects.filter(p => !!p.linkedGoalId).length;
  const linkedIdeas = ideas.filter(i => !!i.linkedProjectId || !!i.linkedGoalId).length;
  const coherenceScore = Math.round(((linkedProjects + linkedIdeas) / totalElements) * 100);

  const avgROI = projects.length > 0 
    ? projects.reduce((acc, p) => acc + p.roiScore, 0) / projects.length 
    : 0;
  const roiScore = Math.min(Math.round(avgROI * 10), 100);

  const disciplineScore = Math.min(goals.length * 10 + projects.length * 5, 100);

  const importantCount = projects.filter(p => p.importance >= 3).length;
  const urgentCount = projects.filter(p => p.urgency >= 3).length;
  const focusScore = projects.length === 0 
    ? 0 
    : urgentCount === 0 ? 100 : Math.round((importantCount / (urgentCount + importantCount)) * 100);

  return {
    coherenceScore,
    roiScore,
    disciplineScore,
    focusScore,
    globalScore: Math.round((coherenceScore + roiScore + disciplineScore + focusScore) / 4)
  };
};

// 5. DECISION ENGINE (Next Actions & Highlights)
export interface NextAction {
  title: string;
  description: string;
  actionLabel?: string;
  actionTab?: string;
}

export function getRecommendedNextAction(state: AppState): NextAction {
  const { goals, projects } = state;

  if (goals.length === 0) {
    return { title: 'Define your first goal', description: 'Start with a target.', actionLabel: 'Go to Goals', actionTab: 'goals' };
  }

  if (projects.length === 0) {
    return { title: 'Launch a project', description: 'Goals need vehicles.', actionLabel: 'Go to Projects', actionTab: 'projects' };
  }

  const bestROIProject = [...projects].sort((a, b) => b.roiScore - a.roiScore)[0];
  if (bestROIProject && bestROIProject.roiScore > 2) {
    return { title: `Focus on ${bestROIProject.title}`, description: 'Exceptional ROI detected.', actionLabel: 'Activate Focus Mode' };
  }

  return { title: 'Keep the momentum', description: 'Workspace is balanced.', actionLabel: 'View Dashboard', actionTab: 'dashboard' };
}

export function getFocusProject(projects: Project[]): Project | null {
  if (projects.length === 0) return null;
  return [...projects].sort((a, b) => (b.roiScore * b.importance) - (a.roiScore * a.importance))[0];
}

export function getProgressionStatus(history: ScoreSnapshot[]) {
  if (history.length < 2) return "Start acting to track your growth";
  const current = history[history.length - 1];
  const previous = history[history.length - 2];
  
  if (current.coherenceScore > previous.coherenceScore + 5) return "Strategic alignment is improving!";
  if (current.roiScore > previous.roiScore + 5) return "Your project impact is increasing.";
  
  return "Stable execution trajectory.";
}

export interface Highlights {
  bestOpportunity: { project: Project; explanation: string } | null;
  biggestProblem: { insight: Insight; explanation: string } | null;
  mostAligned: { item: Project; explanation: string } | null;
}

export function getHighlights(state: AppState): Highlights {
  const { projects, insights } = state;

  const bestOpportunity = projects.length > 0
    ? { 
        project: [...projects].sort((a, b) => b.roiScore - a.roiScore)[0],
        explanation: "High ROI project detected. Finishing this will significantly boost your trajectory."
      }
    : null;

  const biggestProblem = insights.length > 0
    ? {
        insight: [...insights].sort((a, b) => (b.severity === 'high' ? 2 : 1) - (a.severity === 'high' ? 2 : 1))[0],
        explanation: "Critical strategic imbalance identified. Address this to maintain operational velocity."
      }
    : null;

  const mostAligned = projects.filter(p => !!p.linkedGoalId).length > 0
    ? {
        item: projects.filter(p => !!p.linkedGoalId)[0],
        explanation: "Perfect correlation between this project and your mission goals."
      }
    : null;

  return { bestOpportunity, biggestProblem, mostAligned };
}

// 6. MISSION TRACKING
export const checkMissions = (state: AppState): Challenge[] => {
  return state.challenges.map(mission => {
    if (mission.status === 'completed') return mission;

    let isCompleted = false;
    let current = 0;
    let target = 0;
    let label = '';

    switch (mission.conditionType) {
      case 'linking':
        const linkedCount = state.projects.filter(p => p.linkedGoalId !== null).length;
        target = 1;
        current = linkedCount >= 1 ? 1 : 0;
        isCompleted = linkedCount >= 1;
        label = `${current} / ${target} linked project`;
        break;
      case 'focus_score':
        current = Math.round(state.progress.focusScore);
        target = 70;
        isCompleted = current > target;
        label = `Score: ${current} / ${target}`;
        break;
      default:
        break;
    }

    if (isCompleted) {
      return { ...mission, progress: { current, target, label }, status: 'completed', completedAt: Date.now() };
    }

    return { ...mission, progress: { current, target, label } };
  });
};
