import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, X, RotateCcw, Info, Sparkles, CheckCircle2, 
  LayoutDashboard, Target, Briefcase, Lightbulb, Trophy, 
  Layers, LogOut, User as UserIcon, Zap, MessageSquare,
  Calendar, TrendingUp, Edit2, Trash2, Link, ArrowLeft
} from 'lucide-react';
import { useApp } from './App';
import { getFocusProject } from './logic';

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
export const Tooltip: React.FC<{ content: React.ReactNode; children: React.ReactNode; delay?: number }> = ({ content, children, delay = 0.3 }) => {
  const [isVisible, setIsVisible] = useState(false);
  let timeout: NodeJS.Timeout;
  const show = () => { timeout = setTimeout(() => setIsVisible(true), delay * 1000); };
  const hide = () => { clearTimeout(timeout); setIsVisible(false); };

  return (
    <div className="relative inline-block" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 5 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 5 }} className="absolute z-50 px-3 py-2 text-xs font-medium text-tooltip-text bg-tooltip-bg rounded-lg shadow-xl -translate-x-1/2 left-1/2 bottom-full mb-2 whitespace-nowrap border border-floating-border">
            {content}<div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-tooltip-bg" />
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
        <motion.div key={theme} initial={{ y: 20, opacity: 0, rotate: -45 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -20, opacity: 0, rotate: 45 }} className="flex items-center justify-center">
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
        <motion.div initial={{ opacity: 0, y: 50, scale: 0.9, x: '-50%' }} animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }} exit={{ opacity: 0, y: 20, scale: 0.9, x: '-50%' }} className={`fixed bottom-8 left-1/2 z-[100] flex items-center gap-4 px-5 py-4 rounded-2xl shadow-2xl border ${notification?.type === 'welcome' ? 'bg-accent text-white' : 'bg-floating-bg text-floating-text border-floating-border'}`}>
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
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'goals', label: 'Strategic Goals', icon: Target },
    { id: 'projects', label: 'Active Projects', icon: Briefcase },
    { id: 'ideas', label: 'Ideas Lab', icon: Lightbulb },
    { id: 'strategy', label: 'Coherence Engine', icon: Layers },
    { id: 'progress', label: 'Rewards & XP', icon: Trophy },
    { id: 'about', label: 'About Us', icon: Zap },
    { id: 'contact', label: 'Contact Us', icon: MessageSquare },
  ];

  return (
    <>
      <AnimatePresence>{isOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden" />}</AnimatePresence>
      <aside className={`w-[240px] h-screen bg-sidebar-bg border-r border-border flex flex-col fixed left-0 top-0 z-50 transition-transform lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 pb-4 flex flex-col items-center lg:items-start cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
          <div className="flex items-center gap-3"><Logo variant="icon" size={32} theme={theme} /><div className="flex flex-col"><span className="text-xl font-black text-text-main group-hover:text-accent">AtlasCore</span></div></div>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button key={item.id} onClick={() => { setActiveTab(item.id); onClose(); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === item.id ? 'bg-bg-tertiary text-text-main font-semibold' : 'text-text-muted hover:bg-bg-secondary'}`}>
              <item.icon className="w-4 h-4" /> <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border mt-auto">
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
