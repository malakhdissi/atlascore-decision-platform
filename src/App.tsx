import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, getAdditionalUserInfo } from 'firebase/auth';
import { 
  AppState, Goal, Project, Idea, Challenge, UserProgress, User, HistoryAction, StrategicScores 
} from './types';
import { 
  auth, googleProvider, githubProvider, linkedinProvider,
  generateInsights, calculateStrategicScores as updateProgress, 
  calculateROI, checkMissions 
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
  addProject: (project: Omit<Project, 'id' | 'roiScore' | 'createdAt'>) => void;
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
}

const GUEST_USER_KEY = 'atlascore_guest_user';
const DATA_PREFIX = 'atlascore_data_';

const initialState: Omit<AppState, 'user'> = {
  goals: [], projects: [], ideas: [], insights: [], progression: [],
  challenges: [
    { id: 'c1', title: 'Apprentice Architect', description: 'Link your first project to a goal.', xpReward: 100, status: 'active' as any, conditionType: 'linking', xpGranted: false },
    { id: 'c2', title: 'Strategic Serenity', description: 'Maintain a focus score above 70%.', xpReward: 200, status: 'active' as any, conditionType: 'focus_score', xpGranted: false },
    { id: 'c3', title: 'Maximum Impact', description: 'Create a project with an ROI > 2.0.', xpReward: 150, status: 'active' as any, conditionType: 'roi_high', xpGranted: false },
  ],
  progress: { xp: 0, level: 1, streak: 0, coherenceScore: 0, roiScore: 0, disciplineScore: 0, focusScore: 0, globalScore: 0 }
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

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('atlascore_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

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
        progress.level = Math.floor(progress.xp / 500) + 1;
      }
      const now = Date.now();
      let newProgression = prev.progression;
      if (!newProgression[0] || (now - newProgression[newProgression.length-1].timestamp > 60000)) {
        newProgression = [...prev.progression, { timestamp: now, ...scores }].slice(-50);
      }
      return { ...prev, insights, progress, challenges: updatedChallenges, progression: newProgression };
    });
  }, [user]);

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

  const pushToHistory = (action: HistoryAction) => {
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
    setHistoryAction(action);
    undoTimeoutRef.current = setTimeout(() => setHistoryAction(null), 4000);
  };

  const undo = () => {
    if (!historyAction) return;
    const { entityType, data, type } = historyAction;
    const col = entityType === 'goal' ? 'goals' : entityType === 'project' ? 'projects' : 'ideas';
    setState((prev: any) => ({ ...prev, [col]: type === 'delete' ? [...prev[col], data] : prev[col].map((i: any) => i.id === data.id ? data : i) }));
    setHistoryAction(null);
  };

  return (
    <AppContext.Provider value={{
      user, ...state, activeTab, setActiveTab, historyAction, selectedEntity, focusModeActive, 
      toggleFocusMode: () => setFocusModeActive(!focusModeActive), login, logout,
      addGoal: (g) => setState(p => ({ ...p, goals: [...p.goals, { ...g, id: crypto.randomUUID(), createdAt: Date.now() }] })),
      updateGoal: (id, u) => setState(p => ({ ...p, goals: p.goals.map(g => g.id === id ? { ...g, ...u } : g) })),
      deleteGoal: (id) => setState(p => ({ ...p, goals: p.goals.filter(g => g.id !== id) })),
      addProject: (pj) => setState(p => ({ ...p, projects: [...p.projects, { ...pj, id: crypto.randomUUID(), roiScore: calculateROI(pj.impact, pj.effort), createdAt: Date.now() }] })),
      updateProject: (id, u) => setState(p => ({ ...p, projects: p.projects.map(pj => pj.id === id ? { ...pj, ...u, roiScore: calculateROI(u.impact ?? pj.impact, u.effort ?? pj.effort) } : pj) })),
      deleteProject: (id) => setState(p => ({ ...p, projects: p.projects.filter(p => p.id !== id) })),
      addIdea: (i) => setState(p => ({ ...p, ideas: [...p.ideas, { ...i, id: crypto.randomUUID(), createdAt: Date.now() }] })),
      updateIdea: (id, u) => setState(p => ({ ...p, ideas: p.ideas.map(i => i.id === id ? { ...i, ...u } : i) })),
      deleteIdea: (id) => setState(p => ({ ...p, ideas: p.ideas.filter(i => i.id !== id) })),
      undo, setSelectedEntity, clearHistory: () => setHistoryAction(null), theme, toggleTheme, authLoading, notification, setNotification
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp must be inside AppProvider');
  return c;
};

/**
 * 2. MAIN LAYOUT
 */
function AppContent() {
  const { user, activeTab, focusModeActive, authLoading, setActiveTab, theme, toggleFocusMode } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (authLoading) return <div className="min-h-screen bg-bg flex items-center justify-center"><div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <AuthScreen />;

  const renderPage = () => {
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
  };

  return (
    <div className="flex min-h-screen bg-bg overflow-x-hidden">
      <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <div className="hidden lg:block fixed top-8 right-8 z-[60]"><ThemeToggle /></div>
      <main className="flex-1 w-full lg:pl-[240px] min-h-screen transition-all duration-300">
        <header className="lg:hidden h-16 bg-sidebar-bg border-b border-border px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}><Logo variant="icon" size={24} theme={theme} /><span className="font-black text-text-main text-sm tracking-tighter">AtlasCore</span></div>
          <div className="flex items-center gap-2"><ThemeToggle className="scale-75 origin-right" /><button onClick={() => setIsMenuOpen(true)} className="p-2 text-text-muted"><div className="flex flex-col gap-1 w-5"><span className="h-0.5 w-full bg-current" /><span className="h-0.5 w-full bg-current" /><span className="h-0.5 w-full bg-current" /></div></button></div>
        </header>
        <div className="p-4 sm:p-8 lg:p-12 max-w-7xl mx-auto w-full"><AnimatePresence mode="wait"><motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="w-full">{renderPage()}<Footer /></motion.div></AnimatePresence></div>
      </main>
      <EntityDetailPanel /><Toast />
      <AnimatePresence>{focusModeActive && <FocusModeView />}</AnimatePresence>
    </div>
  );
}

export default function App() {
  return <AppProvider><AppContent /></AppProvider>;
}
