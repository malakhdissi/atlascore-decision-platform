import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider, OAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { 
  AppState, Project, Insight, ScoreSnapshot, Challenge, StrategicScores, Idea, Goal,
  MetricExplanation, Friend
} from './types';

// 1. FIREBASE CONFIG
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();
export const linkedinProvider = new OAuthProvider('linkedin.com');

// 2. STRATEGIC SCORE ALGORITHM (BEHAVIORAL OS)
/**
 * Calculates the advanced Strategic Score.
 * Not just XP — it's a weighted index of quality, consistency, and alignment.
 */
export const getMetricExplanations = (state: AppState): Record<string, MetricExplanation> => {
  if (!state || !state.progress) return {};
  const { progress } = state;
  return {
    strategicScore: {
      title: 'Strategic Score',
      value: progress.strategicScore,
      tooltip: 'Measures how aligned and execution-focused your system is.',
      formula: '35% Coherence + 25% Focus + 20% ROI + 20% Discipline',
      factors: ['Linked projects', 'ROI', 'Focus consistency', 'Execution streaks', 'Orphan ideas'],
      suggestions: ['Link ideas to goals', 'Improve ROI', 'Complete focus sessions', 'Reduce disconnected projects'],
      trendMeaning: {
        increasing: 'System alignment is tightening; execution quality is rising.',
        decreasing: 'Cognitive load or strategic drift is eroding your clarity.',
        stable: 'Operational velocity is consistent but static.'
      }
    },
    coherenceScore: {
      title: 'Coherence',
      value: progress.coherenceScore,
      tooltip: 'Measures the density of connections between your ideas, projects, and goals.',
      formula: '35% Link Ratio + 45% Goal Alignment + 20% Orphan Penalty',
      factors: ['Linked project ratio', 'Semantic goal alignment', 'Orphan idea penalty'],
      suggestions: ['Connect unlinked ideas', 'Audit project-goal relationships', 'Clean up expired ideas'],
      trendMeaning: {
        increasing: 'Your mental model is becoming more integrated and purposeful.',
        decreasing: 'Information silo effect is increasing; vision is fragmenting.',
        stable: 'Relational density is maintaining equilibrium.'
      }
    },
    focusScore: {
      title: 'Focus Score',
      value: progress.focusScore,
      tooltip: 'Measures your execution intensity on high-importance initiatives.',
      formula: 'Σ(Alignment * Importance) / Σ(100 * Importance)',
      factors: ['Work on Important projects', 'Alignment-weighted effort', 'Session completion'],
      suggestions: ['Prioritize Importance 3+ projects', 'Ignore low-impact urgency', 'Complete deep work blocks'],
      trendMeaning: {
        increasing: 'You are spending more energy on high-leverage tasks.',
        decreasing: 'Urgent trivialities are hijacking your operational bandwidth.',
        stable: 'Execution priority is meeting baseline requirements.'
      }
    },
    roiScore: {
      title: 'ROI Score',
      value: progress.roiScore,
      tooltip: 'Measures the efficiency of your execution (Impact vs Effort).',
      formula: 'Avg(Impact / Effort) normalized to 0-100',
      factors: ['Project Impact', 'Project Effort', 'Success ratio'],
      suggestions: ['Choose high-impact/low-effort projects', 'Automate high-effort tasks', 'Delegate low-impact work'],
      trendMeaning: {
        increasing: 'You are achieving more results with relatively less effort.',
        decreasing: 'Manual labor and low-impact tasks are bloating your system.',
        stable: 'Efficiency levels are remaining within standard ranges.'
      }
    }
  };
};

export const calculateStrategicScores = (state: AppState): StrategicScores => {
  if (!state) return { coherenceScore: 0, roiScore: 0, disciplineScore: 0, focusScore: 0, globalScore: 0, strategicScore: 0 };
  const { goals, projects, ideas, progress } = state;

  // 1. Coherence Score (Refined)
  const projectsWithGoal = projects.filter(p => !!p.linkedGoalId);
  const linkRatio = projects.length > 0 ? projectsWithGoal.length / projects.length : 0;
  
  const alignmentScores = projects.map(p => calculateAlignmentScore(p, goals));
  const avgAlignment = alignmentScores.length > 0 
    ? alignmentScores.reduce((acc, s) => acc + s, 0) / (projects.length * 100) 
    : 0;
  
  const orphanPenalty = Math.max(0, 1 - (ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId).length / 15));
  
  const coherenceScore = Math.round(
    (linkRatio * 0.35 + avgAlignment * 0.45 + orphanPenalty * 0.2) * 100
  );

  // 2. ROI Score: Average ROI of active projects
  const avgROI = projects.length > 0 
    ? projects.reduce((acc, p) => acc + p.roiScore, 0) / projects.length 
    : 0;
  const roiScore = Math.min(Math.round(avgROI * 20), 100); 

  // 3. Discipline Index: Mission completion + Goal clarity + Streak momentum
  const missionImpact = (state.challenges.filter(c => c.status === 'completed').length / (state.challenges.length || 1)) * 40;
  const goalImpact = Math.min(goals.length * 5, 20);
  const streakImpact = Math.min(progress.streak * 5, 40);
  const disciplineScore = Math.round(missionImpact + goalImpact + streakImpact);

  // 4. Focus Score (Refined): Execution intensity
  // Ratio of important projects vs total, weighted by their alignment
  const importantWeight = projects.reduce((acc, p) => acc + (p.importance >= 3 ? p.importance * calculateAlignmentScore(p, goals) : 0), 0);
  const totalWeight = projects.reduce((acc, p) => acc + (p.importance * 100), 0) || 1;
  const focusScore = projects.length === 0 ? 0 : Math.round((importantWeight / totalWeight) * 100);

  // 5. Global Score (Average)
  const globalScore = Math.round((coherenceScore + roiScore + disciplineScore + focusScore) / 4);

  // 6. STRATEGIC SCORE (The behavioral final output)
  // Weighted towards Coherence (35%), Focus (25%), ROI (20%), Discipline (20%)
  const strategicScore = Math.round(
    (coherenceScore * 0.35) + 
    (focusScore * 0.25) + 
    (roiScore * 0.20) + 
    (disciplineScore * 0.20)
  );

  return {
    coherenceScore,
    roiScore,
    disciplineScore,
    focusScore,
    globalScore,
    strategicScore
  };
};

export const calculateAlignmentScore = (project: Project, goals: Goal[]): number => {
  let score = 0;
  const linkedGoal = goals.find(g => g.id === project.linkedGoalId);

  // 1. Structural Link (+40)
  if (project.linkedGoalId) score += 40;
  
  // 2. Goal Validity (+20)
  if (linkedGoal) {
    score += 20;

    // 3. Semantic Match (+20)
    const pTitle = project.title.toLowerCase();
    const gTitle = linkedGoal.title.toLowerCase();
    const gDesc = linkedGoal.description.toLowerCase();
    
    const keywords = gTitle.split(' ').filter(w => w.length > 3);
    const hasMatch = keywords.some(k => pTitle.includes(k)) || 
                     pTitle.includes(gTitle) || 
                     gTitle.includes(pTitle) ||
                     gDesc.includes(pTitle);
    
    if (hasMatch) score += 20;
  }

  // 4. Quality Modifiers (+10 impact, +10 roi)
  if (project.impact >= 7) score += 10;
  if (project.roiScore >= 1.5) score += 10;

  return Math.min(score, 100);
};

export const getProjectQuadrant = (project: Project, goals: Goal[]): { quadrant: string, reason: string } => {
  const alignment = calculateAlignmentScore(project, goals);
  const isHighImpact = project.impact >= 7;
  const isMedImpact = project.impact >= 5;
  const isHighAlignment = alignment >= 60;
  const isMedAlignment = alignment >= 40;
  const isImportant = project.importance >= 3;
  const isUrgent = project.urgency >= 3;
  const isHighROI = project.roiScore >= 1.5;

  // A. Execute Immediately: High impact, High Alignment, Important, and (Urgent or high value)
  if (isHighImpact && isHighAlignment && isImportant && (isUrgent || project.roiScore >= 2)) {
    return { 
      quadrant: 'Execute Immediately', 
      reason: `Strategically critical (${alignment}%) with high impact. Immediate execution drives maximum progression.` 
    };
  }

  // B. Strategic Planning: High/Med impact, High/Med alignment, Important
  // Protect goal-linked projects from the "lower" quadrants
  if ((isHighImpact || isMedImpact) && (isHighAlignment || isMedAlignment) && isImportant) {
    return { 
      quadrant: 'Strategic Planning', 
      reason: `High strategic value identified. Optimal for deliberate planning rather than reactive execution.` 
    };
  }

  // Fallback Protection for any linked strategic projects
  if (project.linkedGoalId && alignment > 30 && project.roiScore >= 0.8) {
    return {
      quadrant: 'Strategic Planning',
      reason: 'Goal-linked initiative preserved to prevent vision fragmentation, despite lower current urgency.'
    };
  }

  // C. Delegate or Automate: Urgent but low strategic alignment
  if (isUrgent && alignment < 50) {
    return { 
      quadrant: 'Delegate or Automate', 
      reason: 'Reactive urgency detected with low strategic alignment. Minimize personal bandwidth here.' 
    };
  }

  // D. Minimize or Eliminate: Low impact, low alignment, no goal connection
  return { 
    quadrant: 'Minimize or Eliminate', 
    reason: alignment < 30 
      ? 'Low coherence with established goals. Likely a distractor from core objectives.' 
      : 'Insufficient leverage compared to other active strategic initiatives.'
  };
};

// 3. XP REBALANCING & ANTI-SPAM
export const ACTION_XP = {
  CREATE_GOAL: 10,
  CREATE_LINKED_PROJECT: 25,
  CREATE_UNLINKED_PROJECT: 5,
  ROI_THRESHOLD_BONUS: 40,
  MISSION_COMPLETE: 75,
  STREAK_MILESTONE: 100,
  FOCUS_SESSION: 20,
  LINK_IDEA: 15,
};

export const getActionXP = (action: keyof typeof ACTION_XP, state: AppState): number => {
  const dailyLimit = 5; // Anti-spam: max 5 times per action per day
  const dailyCounts = state.progress.completedActions || {};
  const currentCount = dailyCounts[action] || 0;

  if (currentCount >= dailyLimit) return 0; // Diminishing returns / anti-spam triggered
  
  return ACTION_XP[action];
};

// 4. STRATEGIC INSIGHTS
export const generateInsights = (state: AppState): Insight[] => {
  const insights: Insight[] = [];
  if (!state || !state.progress) return [];
  const { projects, ideas, progress, goals } = state;

  if (ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId).length > 5) {
    insights.push({
      id: 'i1', type: 'imbalance', title: 'Clarity Leak', severity: 'medium', generatedAt: Date.now(),
      description: 'You have too many unlinked ideas. Your brain is holding noise instead of strategic signals.'
    });
  }

  if (projects.some(p => p.roiScore < 1)) {
    insights.push({
      id: 'i2', type: 'opportunity', title: 'Low Leverage Activity', severity: 'high', generatedAt: Date.now(),
      description: 'Some projects have negative ROI. Discard or delegate to protect your execution velocity.'
    });
  }

  if (progress.strategicScore < 50 && projects.length > 3) {
    insights.push({
      id: 'i3', type: 'advice', title: 'Strategic Realignment', severity: 'high', generatedAt: Date.now(),
      description: 'Your strategic score is low. Stop creating new projects and focus on linking existing ones to core goals.'
    });
  }

  if (goals.length > 0 && projects.length === 0) {
    insights.push({
      id: 'i4', type: 'advice', title: 'Static Vision', severity: 'medium', generatedAt: Date.now(),
      description: 'You have goals but no active projects. This creates "Visionary Friction" where your mind identifies targets but provides no path to them.'
    });
  }

  return insights;
};

// 4.5. HIGHLIGHTS ENGINE
export const getHighlights = (state: { projects: Project[], insights: Insight[], ideas: Idea[], goals: Goal[] }) => {
  const { projects, insights, ideas, goals } = state;
  
  // Best Opportunity: highest strategic alignment, highest ROI, high impact
  const bestOpportunity = projects.length > 0 
    ? { 
        project: [...projects].sort((a,b) => {
          const scoreA = calculateAlignmentScore(a, goals) * a.roiScore * a.impact;
          const scoreB = calculateAlignmentScore(b, goals) * b.roiScore * b.impact;
          return scoreB - scoreA;
        })[0],
        explanation: 'Strategically synchronized with high ROI. This represents your highest-leverage growth vehicle.'
      } 
    : null;

  // Biggest Barrier: Identify unlinked projects, low ROI projects, too many orphan ideas
  const unlinkedProjects = projects.filter(p => !p.linkedGoalId);
  const lowROIProjects = projects.filter(p => p.roiScore < 1);
  const orphanIdeas = ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId);

  let biggestProblem = null;
  if (lowROIProjects.length > 0) {
    biggestProblem = {
      title: 'Inefficient Execution',
      explanation: 'Executing projects with poor ROI is draining your operational velocity. Revise or discard low-impact tasks.'
    };
  } else if (unlinkedProjects.length > 0) {
    biggestProblem = {
      title: 'Strategic Drift',
      explanation: `${unlinkedProjects.length} projects are not linked to goals. You are busy but not directional. Connect them to a North Star.`
    };
  } else if (orphanIdeas.length > 5) {
    biggestProblem = {
      title: 'Cognitive Friction',
      explanation: 'Excessive unlinked ideas are creating mental noise. Link them to goals to increase coherence by ~15%.'
    };
  } else if (insights.length > 0) {
    biggestProblem = {
      title: insights[0].title,
      explanation: insights[0].description
    };
  }

  const mostAligned = projects.filter(p => !!p.linkedGoalId).length > 0 
    ? {
        item: projects.filter(p => !!p.linkedGoalId).sort((a,b) => calculateAlignmentScore(b, goals) - calculateAlignmentScore(a, goals))[0],
        explanation: 'Perfectly synchronized with your north star objectives. Maintain focus here.'
      }
    : null;

  return { bestOpportunity, biggestProblem, mostAligned, unlinkedCount: orphanIdeas.length };
};

// 5. DECISION ENGINE
export interface NextAction {
  title: string;
  description: string;
  actionLabel?: string;
  actionTab?: string;
}

export function getRecommendedNextAction(state: AppState): NextAction {
  if (!state) return { title: 'No State', description: 'System initialization...' };
  const { goals, projects, ideas } = state;

  if (goals.length === 0) return { title: 'Set a North Star', description: 'Execution without a goal is just busywork.', actionLabel: 'Set Goal', actionTab: 'goals' };
  if (projects.length === 0) return { title: 'Launch a Strategic Vehicle', description: 'Goals need projects to manifest.', actionLabel: 'New Project', actionTab: 'projects' };
  
  const unlinked = ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId);
  if (unlinked.length > 0) return { title: 'Forge Connections', description: `Extract value from ${unlinked.length} isolated ideas.`, actionLabel: 'Link Ideas', actionTab: 'ideas' };

  return { title: 'Execute with Precision', description: 'Your strategic mesh is locked. Start a deep work session.', actionLabel: 'Open Focus Mode', actionTab: 'focus' };
}

export function getFocusProject(projects: Project[]): Project | null {
  return [...projects].sort((a, b) => (b.roiScore * b.importance) - (a.roiScore * a.importance))[0] || null;
}

export function getProgressionStatus(history: ScoreSnapshot[]) {
  if (history.length < 2) return "Establishing baseline strategic performance...";
  const curr = history[history.length - 1];
  const prev = history[history.length - 2];
  const delta = curr.strategicScore - prev.strategicScore;
  
  const coherenceDelta = curr.coherenceScore - prev.coherenceScore;
  const focusDelta = curr.focusScore - prev.focusScore;

  if (coherenceDelta > 2) return "Coherence surge: Your strategic mesh is tightening.";
  if (focusDelta > 2) return "Execution focus increased: High-impact output prioritized.";
  if (delta > 5) return "Exceptional strategic momentum: System alignment is optimal.";
  if (delta < -5) return "Operational drag detected: System fragmentation identified.";
  if (coherenceDelta < -2) return "Clarity leak: Too many unlinked concepts detected.";
  
  return "Stable strategic trajectory: Maintain execution density.";
}

// 6. MISSION TRACKING
export const checkMissions = (state: AppState): Challenge[] => {
  return state.challenges.map(c => {
    if (c.status === 'completed') return c;
    let current = 0, target = 1, isCompleted = false, label = '';

    switch (c.conditionType) {
      case 'linking':
        current = state.projects.filter(p => !!p.linkedGoalId).length;
        isCompleted = current >= 1;
        label = `${current} / 1 Linked`;
        break;
      case 'focus_score':
        current = state.progress.focusScore;
        target = 70;
        isCompleted = current >= target && state.projects.length >= 2;
        label = `${current}% Focus`;
        break;
      case 'roi_high':
        current = state.projects.filter(p => p.roiScore >= 2.5).length;
        isCompleted = current >= 1;
        label = `${current} High ROI`;
        break;
      default: break;
    }
    return isCompleted ? { ...c, status: 'completed', completedAt: Date.now() } : { ...c, progress: { current, target, label } };
  });
};

// 7. PRESTIGE SYSTEM
export const canPrestige = (progress: any) => progress.level >= 10 || progress.strategicScore >= 95;

// 8. MOCK SOCIAL DATA (For Demo)
export const MOCK_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Yassine', username: 'yass_strat', strategicScore: 77, streak: 12, level: 8, status: 'online', lastActive: Date.now() },
  { id: 'f2', name: 'Salma', username: 'salma_builds', strategicScore: 69, streak: 4, level: 5, status: 'focused', lastActive: Date.now() - 3600000 },
  { id: 'f3', name: 'Alex', username: 'alex_ceo', strategicScore: 91, streak: 45, level: 12, status: 'offline', lastActive: Date.now() - 86400000 },
];

export const calculateROI = (impact: number, effort: number): number => {
  if (effort <= 0) return impact * 2; // Treat 0 effort as high leverage multiplier
  return Number((impact / effort).toFixed(2));
};
