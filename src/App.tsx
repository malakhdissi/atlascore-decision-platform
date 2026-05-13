import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, getAdditionalUserInfo } from 'firebase/auth';
import { 
  AppState, Goal, Project, Idea, Challenge, UserProgress, User, HistoryAction, StrategicScores 
} from './types';
import { 
  auth, googleProvider, githubProvider, linkedinProvider,
  generateInsights, calculateStrategicScores as updateProgress, 
  calculateROI, checkMissions, getActionXP, MOCK_FRIENDS,
  getProgressionStatus
} from './logic';
import { Sidebar, Logo, ThemeToggle, Toast, Footer, EntityDetailPanel, FocusModeView } from './components';
import { 
  Dashboard, GoalsPage, ProjectsPage, IdeasPage, StrategyPage, ProgressPage, AuthScreen, AboutPage, ContactPage 
} from './pages';

/**
 * 1. APP CONTEXT (The State Hub)
 */
interface AppContextType extends AppState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  historyAction: HistoryAction;
  selectedEntity: { type: 'goal' | 'project' | 'idea', id: string } | null;
  focusModeActive: boolean;
  toggleFocusMode: () => void;
  login: (provider: 'google' | 'linkedin' | 'github' | 'guest') => Promise<void>;
  logout: () => Promise<void>;
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addProject: (project: Omit<Project, 'id' | 'roiScore' | 'createdAt' | 'status'>) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addIdea: (idea: Omit<Idea, 'id' | 'createdAt'>) => void;
  updateIdea: (id: string, updates: Partial<Idea>) => void;
  deleteIdea: (id: string) => void;
  undo: () => void;
  setSelectedEntity: (entity: { type: 'goal' | 'project' | 'idea', id: string } | null) => void;
  clearHistory: () => void;
  authLoading: boolean;
  notification: { message: string, type: 'success' | 'info' | 'welcome' } | null;
  setNotification: (n: { message: string, type: 'success' | 'info' | 'welcome' } | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  performAction: (actionKey: string) => void;
}

const GUEST_USER_KEY = 'atlascore_guest_user';
const DATA_PREFIX = 'atlascore_data_';

const initialState: Omit<AppState, 'user'> = {
  goals: [], projects: [], ideas: [], insights: [], progression: [], friends: MOCK_FRIENDS, friendRequests: [], badges: [], weeklyReports: [],
  challenges: [
    { id: 'c1', title: 'Apprentice Architect', description: 'Link your first project to a goal.', xpReward: 100, status: 'active' as any, conditionType: 'linking', xpGranted: false },
    { id: 'c2', title: 'Strategic Serenity', description: 'Maintain a focus score above 70%.', xpReward: 200, status: 'active' as any, conditionType: 'focus_score', xpGranted: false },
    { id: 'c3', title: 'Maximum Impact', description: 'Create a project with an ROI > 2.0.', xpReward: 150, status: 'active' as any, conditionType: 'roi_high', xpGranted: false },
  ],
  progress: { xp: 0, level: 1, prestige: 0, streak: 0, lastActiveDate: Date.now(), coherenceScore: 0, roiScore: 0, disciplineScore: 0, focusScore: 0, globalScore: 0, strategicScore: 0, completedActions: {} }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [state, setState] = useState<Omit<AppState, 'user'>>(initialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [historyAction, setHistoryAction] = useState<HistoryAction>(null);
  const [selectedEntity, setSelectedEntity] = useState<{ type: 'goal' | 'project' | 'idea', id: string } | null>(null);
  const [focusModeActive, setFocusModeActive] = useState(false);
  const [notification, setNotification] = useState<AppContextType['notification']>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('atlascore_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const undoTimeoutRef = useRef<any>(null);

  // Apply theme class immediately to document element
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('atlascore_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(prev => prev === 'light' ? 'dark' : 'light'), []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(prev => ({
          ...prev,
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email || 'Builder',
          email: firebaseUser.email || undefined,
          photoURL: firebaseUser.photoURL || undefined,
          provider: (firebaseUser.providerData[0]?.providerId.split('.')[0] as any) || 'google'
        }));
        localStorage.removeItem(GUEST_USER_KEY);
      } else {
        const savedGuest = localStorage.getItem(GUEST_USER_KEY);
        setUser(savedGuest ? JSON.parse(savedGuest) : null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`${DATA_PREFIX}${user.id}`);
      if (saved) setState(JSON.parse(saved));
    } else {
      setState(initialState);
    }
  }, [user]);

  useEffect(() => {
    if (user) localStorage.setItem(`${DATA_PREFIX}${user.id}`, JSON.stringify(state));
  }, [state, user]);

  const refreshAnalysis = useCallback(() => {
    setState(prev => {
      const insights = generateInsights({ ...prev, user } as any);
      const scores = updateProgress({ ...prev, user } as any);
      const progress = { ...prev.progress, ...scores };
      let updatedChallenges = checkMissions({ ...prev, user, insights, progress } as any);
      let additionalXp = 0;
      updatedChallenges = updatedChallenges.map(m => {
        if (m.status === 'completed' && !m.xpGranted) {
          additionalXp += m.xpReward;
          setNotification({ message: `Mission: ${m.title} +${m.xpReward} XP`, type: 'info' });
          return { ...m, xpGranted: true };
        }
        return m;
      });

      if (additionalXp > 0) {
        progress.xp += additionalXp;
        // Level Roadmap categories
        if (progress.xp < 500) progress.level = 1;
        else if (progress.xp < 1000) progress.level = 2;
        else if (progress.xp < 2000) progress.level = 3;
        else if (progress.xp < 3500) progress.level = 4;
        else progress.level = 5;
      }

      const now = Date.now();
      let newProgression = prev.progression;
      const lastSnapshot = prev.progression[prev.progression.length - 1];
      const hasSignificantChange = !lastSnapshot || Math.abs(scores.strategicScore - lastSnapshot.strategicScore) >= 1;

      if (hasSignificantChange || (now - (lastSnapshot?.timestamp || 0) > 300000)) {
        const tempHistory = [...prev.progression, { timestamp: now, ...scores }];
        const currentReason = getProgressionStatus(tempHistory as any);
        newProgression = [...prev.progression, { timestamp: now, ...scores, reason: currentReason }].slice(-100);
      }

      return { ...prev, insights, progress, challenges: updatedChallenges, progression: newProgression };
    });
  }, [user]);

  const performAction = useCallback((actionKey: string) => {
    const xp = getActionXP(actionKey as any, { ...state, user } as any);
    if (xp > 0) {
      setState(prev => {
        const counts = { ...prev.progress.completedActions };
        counts[actionKey] = (counts[actionKey] || 0) + 1;
        return {
          ...prev,
          progress: { ...prev.progress, xp: prev.progress.xp + xp, completedActions: counts }
        };
      });
      setNotification({ message: `Action verified: +${xp} XP`, type: 'info' });
    } else {
      setNotification({ message: `Max performance reward reached for this action today.`, type: 'info' });
    }
  }, [state, user]);

  useEffect(() => { if (user) refreshAnalysis(); }, [state.goals, state.projects, state.ideas, user, refreshAnalysis]);

  const login = async (provider: string) => {
    if (provider === 'guest') {
      const guestUser: User = { id: 'guest_session', name: 'Guest', provider: 'guest' };
      localStorage.setItem(GUEST_USER_KEY, JSON.stringify(guestUser));
      setUser(guestUser);
    } else {
      const p = provider === 'github' ? githubProvider : googleProvider;
      const r = await signInWithPopup(auth, p);
      setUser({ id: r.user.uid, name: r.user.displayName || 'Builder', provider: provider as any });
      setNotification({ message: 'Welcome back!', type: 'welcome' });
    }
  };

  const logout = async () => {
    if (user?.provider === 'guest') localStorage.removeItem(GUEST_USER_KEY);
    else await signOut(auth);
    setUser(null);
  };

  const contextValue = React.useMemo(() => ({
    user, ...state, activeTab, setActiveTab, historyAction, selectedEntity, focusModeActive, performAction,
    toggleFocusMode: () => { setFocusModeActive(v => !v); if (!focusModeActive) performAction('FOCUS_SESSION'); }, login, logout,
    addGoal: (g: any) => { setState(p => ({ ...p, goals: [...p.goals, { ...g, id: crypto.randomUUID(), createdAt: Date.now() }] })); performAction('CREATE_GOAL'); },
    updateGoal: (id: string, u: any) => setState(p => ({ ...p, goals: p.goals.map(g => g.id === id ? { ...g, ...u } : g) })),
    deleteGoal: (id: string) => setState(p => ({ ...p, goals: p.goals.filter(g => g.id !== id) })),
    addProject: (pj: any) => { 
      setState(p => ({ ...p, projects: [...p.projects, { ...pj, id: crypto.randomUUID(), status: 'active', roiScore: calculateROI(pj.impact, pj.effort), createdAt: Date.now() }] })); 
      performAction(pj.linkedGoalId ? 'CREATE_LINKED_PROJECT' : 'CREATE_UNLINKED_PROJECT'); 
    },
    updateProject: (id: string, u: any) => setState(p => ({ ...p, projects: p.projects.map(pj => pj.id === id ? { ...pj, ...u, roiScore: calculateROI(u.impact ?? pj.impact, u.effort ?? pj.effort) } : pj) })),
    deleteProject: (id: string) => setState(p => ({ ...p, projects: p.projects.filter(p => p.id !== id) })),
    addIdea: (i: any) => setState(p => ({ ...p, ideas: [...p.ideas, { ...i, id: crypto.randomUUID(), createdAt: Date.now() }] })),
    updateIdea: (id: string, u: any) => { 
      const prev = state.ideas.find(i => i.id === id);
      setState(p => ({ ...p, ideas: p.ideas.map(i => i.id === id ? { ...i, ...u } : i) })); 
      if (!prev?.linkedProjectId && u.linkedProjectId) performAction('LINK_IDEA');
    },
    deleteIdea: (id: string) => setState(p => ({ ...p, ideas: p.ideas.filter(i => i.id !== id) })),
    undo: () => {}, setSelectedEntity, clearHistory: () => {}, theme, toggleTheme, authLoading, notification, setNotification
  }), [
    user, state, activeTab, historyAction, selectedEntity, focusModeActive, performAction, 
    login, logout, theme, toggleTheme, authLoading, notification
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp must be inside AppProvider');
  return c;
};

function AppContent() {
  const { user, activeTab, focusModeActive, authLoading, setActiveTab, theme } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (authLoading) return <div className="min-h-screen bg-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <AuthScreen />;

  return (
    <div className="flex min-h-screen bg-bg overflow-x-hidden">
      <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <div className="hidden lg:block fixed top-8 right-8 z-[60]"><ThemeToggle /></div>
      <main className="flex-1 w-full lg:pl-[240px] min-h-screen transition-all duration-300">
        <header className="lg:hidden h-16 bg-sidebar-bg border-b border-border px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}><Logo variant="icon" size={24} theme={theme} /><span className="font-black text-text-main text-sm tracking-tighter">AtlasCore</span></div>
          <div className="flex items-center gap-2"><ThemeToggle className="scale-75 origin-right" /><button onClick={() => setIsMenuOpen(true)} className="p-2 text-text-muted"><div className="flex flex-col gap-1 w-5"><span className="h-0.5 w-full bg-current" /><span className="h-0.5 w-full bg-current" /><span className="h-0.5 w-full bg-current" /></div></button></div>
        </header>
        <div className="p-4 sm:p-8 lg:p-12 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="w-full">
              {(() => {
                switch (activeTab) {
                  case 'dashboard': return <Dashboard />;
                  case 'goals': return <GoalsPage />;
                  case 'projects': return <ProjectsPage />;
                  case 'ideas': return <IdeasPage />;
                  case 'strategy': return <StrategyPage />;
                  case 'progress': return <ProgressPage />;
                  case 'about': return <AboutPage />;
                  case 'contact': return <ContactPage />;
                  default: return <Dashboard />;
                }
              })()}
              <Footer />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <EntityDetailPanel /><Toast />
      <AnimatePresence>{focusModeActive && <FocusModeView />}</AnimatePresence>
    </div>
  );
}

export default function App() {
  return <AppProvider><AppContent /></AppProvider>;
}
