import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, X, RotateCcw, Info, Sparkles, CheckCircle2, 
  LayoutDashboard, Target, Briefcase, Lightbulb, Trophy, 
  Layers, LogOut, User as UserIcon, Zap, MessageSquare,
  Calendar, TrendingUp, Edit2, Trash2, Link, ArrowLeft
} from 'lucide-react';
import { useApp } from './App';
import { 
  MetricExplanation 
} from './types';
import { getFocusProject, getMetricExplanations } from './logic';

/**
 * 0. METRIC CARD WITH EXPLAINABILITY
 */
export const MetricCard: React.FC<{ 
  id: string; 
  icon: any; 
  color: string;
  className?: string;
}> = ({ id, icon: Icon, color, className = '' }) => {
  const app = useApp();
  const explanations = getMetricExplanations(app as any);
  const metric = explanations[id];
  
  if (!metric) return null;

  return (
    <Tooltip delay={0.1} content={
      <div className="p-4 max-w-[280px] space-y-4">
        <div>
          <h4 className="font-black text-white text-xs uppercase tracking-widest mb-1">{metric.title}</h4>
          <p className="text-[10px] text-white/70 leading-relaxed italic border-l-2 border-white/20 pl-2 mb-2">"{metric.tooltip}"</p>
          <div className="bg-white/5 border border-white/10 rounded-lg p-2">
             <p className="text-[8px] font-black text-white/40 uppercase tracking-tighter mb-1">Standard Logic</p>
             <code className="text-[9px] text-accent font-mono font-bold">{metric.formula}</code>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-[9px] font-black text-white/40 uppercase tracking-tighter">Influencing Factors</p>
          <ul className="grid grid-cols-1 gap-1">
            {metric.factors.map(f => (
              <li key={f} className="flex items-center gap-2 text-[10px] text-white/90">
                <div className="w-1 h-1 rounded-full bg-accent" /> {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-[9px] font-black text-white/40 uppercase tracking-tighter">Improvement Paths</p>
          <ul className="grid grid-cols-1 gap-1">
            {metric.suggestions.map(s => (
              <li key={s} className="flex items-center gap-2 text-[10px] text-accent font-bold">
                <Sparkles size={10} /> {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    }>
      <div className={`bg-card-bg border border-border p-6 rounded-3xl shadow-sm space-y-4 group hover:border-accent/40 transition-all cursor-help ${className}`}>
        <div className="flex justify-between items-start">
          <div className={`p-3 rounded-2xl bg-bg border border-border shadow-inner ${color}`}>
            <Icon size={20} />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-2xl font-black text-text-main leading-tight">{metric.value}{metric.unit || ''}</span>
            <div className="flex items-center gap-1 text-[10px] text-text-muted font-bold tracking-tighter">
              {metric.value > 50 ? <TrendingUp size={10} className="text-emerald-500" /> : <TrendingUp size={10} className="rotate-180 text-red-500" />}
              {metric.value > 50 ? 'PEAK' : 'STABLE'}
            </div>
          </div>
        </div>
        <div>
          <h3 className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">{metric.title}</h3>
          <p className="text-xs text-text-muted font-medium mt-1 truncate opacity-60">Hover for strategic insights</p>
        </div>
      </div>
    </Tooltip>
  );
};

/**
 * 1. LOGO
 */
export const Logo: React.FC<{ variant?: 'full' | 'icon'; theme?: 'light' | 'dark'; className?: string; size?: number }> = ({ 
  variant = 'full', theme = 'light', className = '', size = 40 
}) => {
  const navy = '#1e1b4b'; const purple = '#818cf8'; const white = '#ffffff';
  const iconColor = theme === 'light' ? navy : white;
  const textColor = theme === 'light' ? navy : white;
  const sloganColor = theme === 'light' ? '#64748b' : '#94a3b8';

  const icon = (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className="flex-shrink-0">
      <defs><linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor={navy} /><stop offset="100%" stopColor={purple} /></linearGradient></defs>
      <path d="M50 8 L88 30 V70 L50 92 L12 70 V30 L50 8Z" stroke={iconColor} strokeWidth="6" strokeLinejoin="round" />
      <path d="M50 50 L50 92" stroke={purple} strokeWidth="6" strokeLinecap="round" />
      <path d="M50 50 L88 30" stroke={iconColor} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <path d="M50 50 L12 30" stroke={iconColor} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <circle cx="50" cy="50" r="5" fill={purple} />
    </svg>
  );

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {icon}
      {variant === 'full' && (
        <div className="flex flex-col">
          <span className="text-2xl font-bold tracking-tight" style={{ color: textColor }}>AtlasCore</span>
          <span className="text-[9px] font-bold tracking-[0.2em] mt-1 uppercase opacity-60" style={{ color: sloganColor }}>Clarity in Every Decision.</span>
        </div>
      )}
    </div>
  );
};

/**
 * 2. TOOLTIP
 */
export const Tooltip: React.FC<{ content: React.ReactNode; children: React.ReactNode; delay?: number; side?: 'top' | 'bottom' | 'left' | 'right' }> = ({ content, children, delay = 0.3, side = 'top' }) => {
  const [isVisible, setIsVisible] = useState(false);
  let timeout: NodeJS.Timeout;
  const show = () => { timeout = setTimeout(() => setIsVisible(true), delay * 1000); };
  const hide = () => { clearTimeout(timeout); setIsVisible(false); };

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2'
  };

  return (
    <div className="relative inline-block" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className={`absolute z-[100] px-3 py-2 text-xs font-medium text-tooltip-text bg-tooltip-bg rounded-xl shadow-2xl ${positions[side]} min-w-max border border-white/10 backdrop-blur-md pointer-events-none`}>
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * 3. THEME TOGGLE
 */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useApp();
  return (
    <button onClick={toggleTheme} className={`p-2 rounded-xl bg-card-bg border border-border text-text-muted hover:text-accent transition-all active:scale-95 shadow-sm overflow-hidden relative w-10 h-10 flex items-center justify-center ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={theme} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.1 }} className="flex items-center justify-center">
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </motion.div>
      </AnimatePresence>
    </button>
  );
};

/**
 * 4. TOAST
 */
export const Toast: React.FC = () => {
  const { historyAction, undo, clearHistory, notification, setNotification } = useApp();
  const getHistoryMessage = () => {
    if (!historyAction) return '';
    const { type, entityType } = historyAction;
    return `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} ${type === 'delete' ? 'deleted' : 'updated'}.`;
  };
  const isVisible = !!historyAction || !!notification;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95, x: '-50%' }} animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }} exit={{ opacity: 0, y: 15, scale: 0.95, x: '-50%' }} transition={{ duration: 0.2 }} className={`fixed bottom-8 left-1/2 z-[100] flex items-center gap-4 px-5 py-4 rounded-2xl shadow-2xl border ${notification?.type === 'welcome' ? 'bg-accent text-white' : 'bg-floating-bg text-floating-text border-floating-border'}`}>
          {notification ? (
            <div className="flex items-center gap-3">
              {notification.type === 'welcome' ? <Sparkles size={20} className="text-white fill-white/20" /> : <Info size={20} className="text-accent" />}
              <span className="text-sm font-black tracking-tight">{notification.message}</span>
              <button onClick={() => setNotification(null)} className="ml-2 p-1 hover:bg-white/10 rounded-full"><X size={14} /></button>
            </div>
          ) : (
            <><span className="text-sm font-medium pr-2 border-r border-floating-border">{getHistoryMessage()}</span>
              <button onClick={undo} className="flex items-center gap-2 text-sm font-bold text-accent hover:text-accent/80"><RotateCcw size={14} />Undo</button>
              <button onClick={clearHistory} className="p-1 hover:bg-white/10 rounded-full"><X size={14} /></button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * 5. SIDEBAR
 */
export const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { user, logout, activeTab, setActiveTab, theme } = useApp();
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, tooltip: 'Global execution and strategic performance overview.' },
    { id: 'goals', label: 'Strategic Goals', icon: Target, tooltip: 'Define long-term objectives that guide all projects.' },
    { id: 'projects', label: 'Active Projects', icon: Briefcase, tooltip: 'Manage execution vehicles linked to your goals.' },
    { id: 'ideas', label: 'Ideas Lab', icon: Lightbulb, tooltip: 'Capture and connect ideas to strategic outcomes.' },
    { id: 'strategy', label: 'Coherence Engine', icon: Layers, tooltip: 'Analyze alignment between goals, projects, ROI, and execution.' },
    { id: 'progress', label: 'Rewards & XP', icon: Trophy, tooltip: 'Track progression, streaks, achievements, and strategic prestige.' },
    { id: 'about', label: 'About Us', icon: Zap, tooltip: 'Platform philosophy and strategic mission.' },
    { id: 'contact', label: 'Contact Us', icon: MessageSquare, tooltip: 'Connect with our strategic advisors.' },
  ];

  return (
    <>
      <AnimatePresence>{isOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden" />}</AnimatePresence>
      <aside className={`w-[240px] h-screen bg-sidebar-bg border-r border-border flex flex-col fixed left-0 top-0 z-50 transition-all lg:translate-x-0 duration-300 ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full overflow-hidden pointer-events-none lg:pointer-events-auto lg:overflow-visible'}`}>
        <div className="p-8 pb-4 flex flex-col items-center lg:items-start cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="flex items-center gap-3"><Logo variant="icon" size={32} theme={theme} /><div className="flex flex-col"><span className="text-xl font-black text-text-main group-hover:text-accent">AtlasCore</span></div></div>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-6 custom-scrollbar">
          {menuItems.map((item) => (
            <Tooltip key={item.id} side="right" delay={0.1} content={<span className="text-[10px] font-black uppercase tracking-widest">{item.tooltip}</span>}>
              <button onClick={() => { setActiveTab(item.id); onClose(); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${activeTab === item.id ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text-muted hover:bg-bg-secondary'}`}>
                <item.icon className="w-4 h-4" /> <span className="text-sm font-bold">{item.label}</span>
              </button>
            </Tooltip>
          ))}
        </nav>
        <div className="p-4 border-t border-border mt-auto flex-shrink-0 bg-sidebar-bg">
          {user && (
            <div className="mb-4 px-3 py-2 bg-bg-secondary rounded-2xl flex items-center gap-3 border border-border border-dashed">
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-card-bg border border-border flex items-center justify-center overflow-hidden">
                {user.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover" /> : <UserIcon size={18} className="text-accent" />}
              </div>
              <div className="flex-1 min-w-0"><div className="text-[11px] font-black text-text-main truncate uppercase">{user.name}</div></div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button onClick={() => { logout(); onClose(); }} className="flex-1 flex items-center gap-3 px-3 py-2 text-text-muted hover:text-red-600 hover:bg-red-500/10 rounded-lg font-bold"><LogOut size={16} /><span className="text-sm">Logout</span></button>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
};

/**
 * 6. ENTITY DETAIL PANEL
 */
export const EntityDetailPanel: React.FC = () => {
  const { selectedEntity, setSelectedEntity, goals, projects, ideas, deleteGoal, deleteProject, deleteIdea } = useApp();
  if (!selectedEntity) return null;
  const { type, id } = selectedEntity;
  const entity = type === 'goal' ? goals.find(g => g.id === id) : type === 'project' ? projects.find(p => p.id === id) : ideas.find(i => i.id === id);
  if (!entity) return null;

  const handleClose = () => setSelectedEntity(null);
  const handleDelete = () => {
    if (type === 'goal') deleteGoal(entity.id); else if (type === 'project') deleteProject(entity.id); else deleteIdea(entity.id);
    handleClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex justify-end">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose} className="absolute inset-0 bg-overlay-bg backdrop-blur-sm" />
        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="relative w-full sm:max-w-md bg-sidebar-bg h-full shadow-2xl border-l border-border flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-bg rounded-lg">{type === 'goal' ? <Target /> : type === 'project' ? <Briefcase /> : <Lightbulb />}</div>
              <span className="text-xs font-bold uppercase tracking-widest text-text-muted">{type.toUpperCase()} Details</span>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-bg rounded-full"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <section><h2 className="text-xl font-black text-text-main mb-3">{entity.title}</h2><p className="text-sm text-text-muted leading-relaxed">{entity.description || "No description."}</p></section>
            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 bg-bg rounded-xl border border-border">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Importance</span>
                <div className="flex gap-1 mt-2">{[1, 2, 3, 4].map(l => <div key={l} className={`h-1.5 flex-1 rounded-full ${l <= (entity as any).importance ? 'bg-accent' : 'bg-border/50'}`} />)}</div>
              </div>
            </div>
            <div className="pt-4 border-t border-border flex items-center gap-3 text-xs text-text-muted"><Calendar size={16} /><span>Created: {new Date(entity.createdAt).toLocaleDateString()}</span></div>
          </div>
          <div className="p-6 bg-sidebar-bg border-t border-border flex gap-4">
            <button onClick={handleDelete} className="flex-1 py-3 bg-red-500/10 text-red-500 rounded-xl font-black text-xs">Delete</button>
            <button className="flex-1 py-3 bg-text-main text-bg rounded-xl font-black text-xs hover:bg-accent hover:text-white">Edit</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

/**
 * 7. FOCUS MODE VIEW
 */
export const FocusModeView: React.FC = () => {
  const { projects, ideas, toggleFocusMode, setSelectedEntity } = useApp();
  const focusProject = getFocusProject(projects);
  if (!focusProject) return (
    <div className="fixed inset-0 bg-bg z-50 flex flex-col items-center justify-center p-8 text-center">
      <Zap size={48} className="text-text-muted opacity-20 mb-6" />
      <h2 className="text-2xl font-bold text-text-main mb-2">No Priority Identified</h2>
      <button onClick={toggleFocusMode} className="flex items-center gap-2 text-sm font-bold text-accent"><ArrowLeft size={16} /> Back</button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-bg z-[60] flex flex-col pt-20">
      <div className="max-w-4xl mx-auto w-full px-8 pb-32">
        <div className="flex justify-between items-center mb-16">
          <button onClick={toggleFocusMode} className="flex items-center gap-2 text-sm font-bold text-text-muted hover:text-text-main"><ArrowLeft size={18} /> Exit Focus</button>
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent animate-pulse" /><span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Active Focus</span></div>
        </div>
        <div className="space-y-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3"><div className="p-3 bg-accent/5 text-accent rounded-2xl border border-accent/10"><Target size={32} /></div><h1 className="text-4xl md:text-5xl font-black text-text-main">{focusProject.title}</h1></div>
            <p className="text-xl text-text-muted max-w-2xl">{focusProject.description || "Focus effort on this high-leverage project."}</p>
          </div>
          <div className="pt-16 flex justify-center">
             <button className="px-12 py-5 bg-text-main text-white font-black rounded-2xl flex items-center gap-3 hover:bg-accent transition-all shadow-xl shadow-black/10"><Zap size={20} /> WORK ON THIS NOW</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/**
 * 8. FOOTER
 */
export const Footer: React.FC = () => {
  const { setActiveTab } = useApp();
  return (
    <footer className="w-full py-8 mt-20 border-t border-border">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 px-4">
        <div className="flex flex-col items-center md:items-start">
           <div className="text-xl font-black text-text-main">AtlasCore</div>
           <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Clarity in Every Decision</p>
        </div>
        <div className="flex items-center gap-8">
          <button onClick={() => setActiveTab('about')} className="text-xs font-bold text-text-muted hover:text-accent">About Us</button>
          <button onClick={() => setActiveTab('contact')} className="text-xs font-bold text-text-muted hover:text-accent">Contact Us</button>
        </div>
        <div className="text-[10px] text-text-muted">© {new Date().getFullYear()} AtlasCore. All rights reserved.</div>
      </div>
    </footer>
  );
};
