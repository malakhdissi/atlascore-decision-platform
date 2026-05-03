import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Target, Briefcase, Lightbulb, Trash2, Calendar, Pencil, 
  Zap, LayoutGrid, Scale, HelpCircle, Target as TargetIcon, ArrowRight,
  TrendingUp, Sparkles, CheckCircle2, ChevronRight, AlertCircle, Focus,
  Layout, Monitor, Github, Send, MessageSquare, Mail, User, Star, Lock, Trophy
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';
import { useApp } from './App';
import { Tooltip, ThemeToggle } from './components';
import { 
  getRecommendedNextAction, getHighlights, getFocusProject, getProgressionStatus, calculateROI 
} from './logic';
import { Importance, Urgency } from './types';

/**
 * 1. DASHBOARD
 */
export const Dashboard: React.FC = () => {
  const { user, progress, insights, goals, projects, ideas, setSelectedEntity, progression, setActiveTab, toggleFocusMode } = useApp();
  const nextAction = getRecommendedNextAction({ progress, insights, goals, projects, ideas, progression, user: null } as any);
  const highlights = getHighlights({ projects, insights, ideas } as any);
  const focusProject = getFocusProject(projects);
  const scores = [
    { label: 'Coherence', value: progress.coherenceScore, color: 'text-accent', tooltip: "Alignment level between items." },
    { label: 'Avg ROI', value: progress.roiScore, tooltip: "Avg project return on investment." },
    { label: 'Active Ideas', value: ideas.length, tooltip: "Ideas waiting for processing." },
    { label: 'Discipline', value: progress.disciplineScore, tooltip: "Challenge completion consistency." },
  ];

  return (
    <div className="space-y-8 md:space-y-12 max-w-6xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div><h1 className="text-2xl sm:text-3xl font-black text-text-main tracking-tight leading-tight">{user?.name ? `Welcome back, ${user.name.split(' ')[0]} 👋` : 'Intelligence Dashboard'}</h1><p className="text-text-muted mt-1 text-xs sm:text-sm font-medium">Decide better. Execute faster. Link everything.</p></div>
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto"><div className="flex gap-2 mr-0 md:mr-4"><Tooltip content="Lvl based on XP."><div className="stat-pill bg-card-bg border border-border text-[10px] sm:text-xs px-3 py-1.5"><span className="text-accent">●</span> LVL {progress.level}</div></Tooltip><Tooltip content="Daily activity streak."><div className="stat-pill bg-card-bg border border-border text-[10px] sm:text-xs px-3 py-1.5"><span className="text-amber-500">🔥</span> {progress.streak}</div></Tooltip></div>
        <button onClick={toggleFocusMode} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-text-main text-bg px-5 py-2.5 rounded-xl font-bold hover:bg-accent hover:text-white transition-all shadow-lg shadow-black/10 text-xs sm:text-sm"><Focus size={16} /> Focus Mode</button></div>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-accent text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl shadow-accent/20"><div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6"><div className="space-y-2"><div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[9px] font-black uppercase tracking-widest">Next Action</div><h3 className="text-xl sm:text-2xl font-black">{nextAction.title}</h3><p className="text-white/80 text-xs sm:text-sm font-medium">{nextAction.description}</p></div>{nextAction.actionLabel && <button onClick={() => { if (nextAction.actionTab) setActiveTab(nextAction.actionTab); if (nextAction.actionLabel === 'Activate Focus Mode') toggleFocusMode(); }} className="w-full md:w-auto px-6 py-3.5 bg-white text-accent font-black rounded-xl hover:scale-105 transition-all shadow-xl">{nextAction.actionLabel} <ArrowRight size={16} /></button>}</div></motion.div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Opportunity Card */}
        <div className="bg-card-bg border border-border p-6 rounded-2xl shadow-sm hover:border-emerald-200 transition-all flex flex-col group min-w-0"><div className="flex items-center gap-2 text-emerald-600 mb-4"><TrendingUp size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Best Opportunity</span></div>{highlights.bestOpportunity ? <div className="space-y-2 flex-1"><h4 className="font-bold text-text-main truncate text-xs">{highlights.bestOpportunity.project.title}</h4><p className="text-[11px] text-text-muted line-clamp-2">{highlights.bestOpportunity.explanation}</p></div> : <p className="text-xs text-text-muted italic flex-1">None found.</p>}<button onClick={() => highlights.bestOpportunity && setSelectedEntity({ type: 'project', id: highlights.bestOpportunity.project.id })} className="mt-4 text-[10px] font-black uppercase text-accent tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">Details <ChevronRight size={10} /></button></div>
        {/* Barrier Card */}
        <div className="bg-card-bg border border-border p-6 rounded-2xl shadow-sm hover:border-red-200 transition-all flex flex-col group min-w-0"><div className="flex items-center gap-2 text-red-600 mb-4"><AlertCircle size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Biggest Barrier</span></div>{highlights.biggestProblem ? <div className="space-y-2 flex-1"><h4 className="font-bold text-text-main truncate text-xs">{highlights.biggestProblem.insight.title}</h4><p className="text-[11px] text-text-muted line-clamp-2">{highlights.biggestProblem.explanation}</p></div> : <p className="text-xs text-text-muted italic flex-1">No barriers.</p>}<button onClick={() => setActiveTab('strategy')} className="mt-4 text-[10px] font-black uppercase text-accent tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">Optimize <ChevronRight size={10} /></button></div>
        {/* Alignment Card */}
        <div className="bg-card-bg border border-border p-6 rounded-2xl shadow-sm hover:border-blue-200 transition-all flex flex-col group min-w-0"><div className="flex items-center gap-2 text-blue-600 mb-4"><Target size={16} /><span className="text-[10px] font-black uppercase tracking-widest">Most Aligned</span></div>{highlights.mostAligned ? <div className="space-y-2 flex-1"><h4 className="font-bold text-text-main truncate text-xs">{highlights.mostAligned.item.title}</h4><p className="text-[11px] text-text-muted line-clamp-2">{highlights.mostAligned.explanation}</p></div> : <p className="text-xs text-text-muted italic flex-1">Link items to see.</p>}<button onClick={() => highlights.mostAligned && setSelectedEntity({ type: 'project', id: highlights.mostAligned.item.id })} className="mt-4 text-[10px] font-black uppercase text-accent tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">Check Integrity <ChevronRight size={10} /></button></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
          {scores.map((score, i) => (
            <Tooltip key={score.label} content={score.tooltip}><motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card-bg border border-border p-6 rounded-2xl text-center shadow-sm hover:border-accent/30 transition-colors cursor-help group"><span className={`text-2xl font-black ${score.color || 'text-text-main'}`}>{score.label === 'Avg ROI' ? (progress.roiScore / 10).toFixed(1) : score.value}{score.label === 'Discipline' ? '%' : ''}</span><p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">{score.label}</p></motion.div></Tooltip>
          ))}
        </div>
        <div className="lg:col-span-2 bg-card-bg border border-border rounded-2xl p-6 shadow-sm flex flex-col min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"><div><h3 className="font-bold text-text-main">Strategic Evolution</h3><p className="text-[10px] text-text-muted font-bold tracking-widest uppercase mt-1">{getProgressionStatus(progression)}</p></div></div>
          <div className="flex-1 h-[200px] w-full relative">
            {progression.length < 2 ? <div className="absolute inset-0 flex items-center justify-center text-xs text-text-muted">Tracking growth data...</div> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progression.map(s => ({ ...s, time: new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} /><XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }} /><RechartsTooltip content={({ active, payload }) => active && payload ? <div className="bg-floating-bg border border-floating-border p-3 rounded-xl shadow-xl"><p className="text-[10px] font-black text-floating-text mb-2">{payload[0].payload.time}</p><div className="space-y-1"><div className="flex justify-between gap-4"><span className="text-[10px] text-floating-text">Global Score</span><span className="text-[10px] font-black text-accent">{payload[0].value}%</span></div></div></div> : null} /><Line type="monotone" dataKey="globalScore" stroke="var(--color-accent)" strokeWidth={3} dot={false} activeDot={{ r: 4, fill: 'var(--color-accent)' }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 2. GOALS PAGE
 */
export const GoalsPage: React.FC = () => {
  const { goals, addGoal, deleteGoal, setSelectedEntity, setNotification } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', description: '', importance: 2 as Importance });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); if (!newGoal.title.trim()) return;
    addGoal(newGoal); setNotification({ message: 'Focus locked. Goal created.', type: 'welcome' });
    setNewGoal({ title: '', description: '', importance: 2 }); setIsAdding(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center"><div><h2 className="text-2xl font-black text-text-main">Strategic Goals</h2><p className="text-text-muted text-sm">Define your north star.</p></div><button onClick={() => setIsAdding(true)} className="bg-accent text-white px-5 py-2.5 rounded-xl font-black text-sm"><Plus size={18} /> New Goal</button></div>
      {isAdding && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-card-bg border border-border rounded-2xl p-6"><form onSubmit={handleSubmit} className="space-y-6"><input autoFocus value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})} placeholder="Goal Title" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-main text-sm" /><textarea value={newGoal.description} onChange={e => setNewGoal({...newGoal, description: e.target.value})} placeholder="Description" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-main text-sm" /><div className="flex flex-col sm:flex-row justify-end gap-3 pt-2"><button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2.5 text-text-muted">Cancel</button><button type="submit" className="bg-text-main text-bg px-8 py-3 rounded-xl font-black hover:bg-accent hover:text-white">Save Goal</button></div></form></motion.div>)}
      <div className="grid grid-cols-1 gap-4">
        {goals.map((goal, i) => (
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} key={goal.id} className="bg-card-bg border border-border p-6 rounded-2xl flex items-center justify-between group cursor-pointer" onClick={() => setSelectedEntity({ type: 'goal', id: goal.id })}><div className="flex items-center gap-6"><div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600"><Target size={24} /></div><div className="min-w-0"><h3 className="text-lg font-black text-text-main truncate">{goal.title}</h3><div className="flex items-center gap-3"><span className="text-[10px] text-text-muted"><Calendar size={13} className="inline mr-1" />{new Date(goal.createdAt).toLocaleDateString()}</span><span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${goal.importance >= 3 ? 'bg-red-100 dark:bg-red-950/40 text-red-700' : 'bg-blue-100 text-accent'}`}>{goal.importance === 4 ? 'Vital' : 'Standard'}</span></div></div></div><button onClick={(e) => { e.stopPropagation(); deleteGoal(goal.id); }} className="p-2 text-text-muted opacity-20 group-hover:opacity-100 hover:text-red-500"><Trash2 size={14} /></button></motion.div>
        ))}
      </div>
    </div>
  );
};

/**
 * 3. PROJECTS PAGE
 */
export const ProjectsPage: React.FC = () => {
  const { projects, goals, addProject, deleteProject, setSelectedEntity, setNotification } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', description: '', linkedGoalId: '', importance: 2 as Importance, urgency: 2 as Urgency, effort: 5, impact: 5 });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); if (!newProject.title.trim()) return;
    addProject({ ...newProject, linkedGoalId: newProject.linkedGoalId || null }); setNotification({ message: 'Project launched.', type: 'welcome' });
    setIsAdding(false); setNewProject({ title: '', description: '', linkedGoalId: '', importance: 2, urgency: 2, effort: 5, impact: 5 });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center"><div><h2 className="text-2xl font-black text-text-main">Active Projects</h2><p className="text-text-muted text-sm">Turn vision into execution.</p></div><button onClick={() => setIsAdding(true)} className="bg-amber-600/10 text-amber-600 hover:bg-amber-600 hover:text-white px-5 py-2.5 rounded-xl font-black text-sm border border-amber-600/20 transition-all"><Plus size={18} /> New Project</button></div>
      {isAdding && (<motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-card-bg border border-border rounded-2xl p-6 sm:p-8 shadow-xl"><form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8"><div className="space-y-4"><input value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} placeholder="Project Name" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-main text-sm" /><select value={newProject.linkedGoalId} onChange={e => setNewProject({...newProject, linkedGoalId: e.target.value})} className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-main text-sm"><option value="">-- No Goal --</option>{goals.map(g => (<option key={g.id} value={g.id}>{g.title}</option>))}</select></div><div className="space-y-6"><div className="p-6 bg-bg-secondary rounded-2xl space-y-6"><div className="space-y-2"><div className="flex justify-between text-[10px] font-black uppercase text-text-muted"><span>Effort: {newProject.effort}</span></div><input type="range" min="1" max="10" value={newProject.effort} onChange={e => setNewProject({...newProject, effort: Number(e.target.value)})} className="w-full h-1.5 accent-amber-600 rounded-full" /></div><div className="space-y-2"><div className="flex justify-between text-[10px] font-black uppercase text-text-muted"><span>Impact: {newProject.impact}</span></div><input type="range" min="1" max="10" value={newProject.impact} onChange={e => setNewProject({...newProject, impact: Number(e.target.value)})} className="w-full h-1.5 accent-amber-600 rounded-full" /></div></div><div className="flex justify-end gap-3"><button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2.5 text-text-muted">Cancel</button><button type="submit" className="bg-text-main text-bg px-8 py-3 rounded-xl font-black">Launch Project</button></div></div></form></motion.div>)}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project, i) => (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} key={project.id} onClick={() => setSelectedEntity({ type: 'project', id: project.id })} className="bg-card-bg border border-border rounded-2xl flex flex-col group cursor-pointer overflow-hidden"><div className="p-6 flex-1 space-y-4"><div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 w-fit"><Briefcase size={18} /></div><div className="min-w-0"><h3 className="font-bold text-text-main text-sm line-clamp-2">{project.title}</h3></div><div className="grid grid-cols-2 gap-3"><div className="bg-bg-secondary border border-border rounded-xl p-3"><p className="text-[9px] text-text-muted uppercase font-black mb-1">ROI Score</p><p className="text-xl font-black text-text-main">{project.roiScore.toFixed(2)}</p></div><div className="bg-bg-secondary border border-border rounded-xl p-3"><p className="text-[9px] text-text-muted uppercase font-black mb-1">Impact</p><p className="text-xl font-black text-text-main">{project.impact}/10</p></div></div></div><div className="px-6 py-4 bg-bg-secondary border-t border-border flex items-center justify-between"><div className="flex gap-1">{[...Array(4)].map((_, idx) => (<div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx < project.importance ? 'bg-amber-500' : 'bg-bg-tertiary'}`} />))}</div><span className="text-[9px] text-text-muted font-black uppercase tracking-widest"><Zap size={10} className="inline mr-1" />Urgency {project.urgency}</span></div></motion.div>
        ))}
      </div>
    </div>
  );
};

/**
 * 4. IDEAS LAB
 */
export const IdeasPage: React.FC = () => {
  const { ideas, addIdea, deleteIdea, setSelectedEntity, setNotification } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newIdea, setNewIdea] = useState({ title: '', description: '', linkedProjectId: '', linkedGoalId: '', importance: 2 as Importance, urgency: 2 as Urgency });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); if (!newIdea.title.trim()) return;
    addIdea(newIdea); setNotification({ message: 'Idea captured in the lab.', type: 'welcome' });
    setIsAdding(false); setNewIdea({ title: '', description: '', linkedProjectId: '', linkedGoalId: '', importance: 2, urgency: 2 });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center"><div><h2 className="text-2xl font-black text-text-main">Ideas Lab</h2><p className="text-text-muted text-sm">Capture intuition. Forge the future.</p></div><button onClick={() => setIsAdding(true)} className="bg-purple-600 text-white px-5 py-2.5 rounded-xl font-black text-sm"><Plus size={18} /> Quick Capture</button></div>
      {isAdding && (<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card-bg border border-border rounded-2xl p-8"><form onSubmit={handleSubmit} className="space-y-6"><input autoFocus value={newIdea.title} onChange={e => setNewIdea({...newIdea, title: e.target.value})} placeholder="What's the breakthrough?" className="w-full bg-transparent border-none text-2xl font-black text-text-main placeholder:text-text-muted/40 focus:outline-none" /><div className="flex justify-end gap-3 pt-6 border-t border-border"><button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2.5 text-text-muted">Cancel</button><button type="submit" className="bg-text-main text-bg px-8 py-3 rounded-xl font-black">Store Idea</button></div></form></motion.div>)}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={idea.id} onClick={() => setSelectedEntity({ type: 'idea', id: idea.id })} className={`p-6 rounded-2xl border transition-all flex flex-col group cursor-pointer ${!idea.linkedProjectId && !idea.linkedGoalId ? 'bg-bg-tertiary border-dashed' : 'bg-card-bg'}`}><div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-900/40 text-purple-600 w-fit mb-6"><Lightbulb size={18} /></div><h3 className="font-bold text-text-main mb-6 text-sm tracking-tight line-clamp-3 leading-tight uppercase">{idea.title}</h3>{!idea.linkedProjectId && !idea.linkedGoalId && (<div className="flex items-center gap-2 text-[9px] font-black py-1 bg-red-100 text-red-700 px-3 rounded-lg border border-red-100 uppercase tracking-widest mt-auto"><AlertCircle size={10} /> Isolated Idea</div>)}</motion.div>
        ))}
      </div>
    </div>
  );
};

/**
 * 5. STRATEGY MATRIX
 */
export const StrategyPage: React.FC = () => {
  const { projects, progress, insights, setSelectedEntity } = useApp();
  const doFirst = projects.filter(p => p.importance >= 3 && p.urgency >= 3);
  const schedule = projects.filter(p => p.importance >= 3 && p.urgency <= 2);
  const delegate = projects.filter(p => p.importance <= 2 && p.urgency >= 3);
  const minimize = projects.filter(p => p.importance <= 2 && p.urgency <= 2);
  const categories = [
    { title: 'Do First', items: doFirst, bg: 'bg-emerald-500/10 text-emerald-600', border: 'border-emerald-200' },
    { title: 'Schedule', items: schedule, bg: 'bg-blue-500/10 text-blue-600', border: 'border-blue-200' },
    { title: 'Delegate', items: delegate, bg: 'bg-amber-500/10 text-amber-600', border: 'border-amber-200' },
    { title: 'Minimize', items: minimize, bg: 'bg-bg-secondary text-text-muted', border: 'border-border' },
  ];

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div><h2 className="text-3xl font-bold text-text-main tracking-tight">Strategy Matrix</h2><p className="text-text-muted mt-1 text-sm">The chessboard of your execution.</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.map((cat, i) => (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} key={cat.title} className={`p-6 rounded-2xl border ${cat.border} ${cat.bg} flex flex-col min-h-[220px]`}><h3 className="font-black uppercase tracking-widest text-[11px] mb-4">{cat.title}</h3><div className="flex-1 space-y-2 overflow-y-auto max-h-[140px] pr-2">{cat.items.map(p => (<div key={p.id} onClick={() => setSelectedEntity({ type: 'project', id: p.id })} className="text-xs bg-white/80 dark:bg-card-bg/80 p-3 rounded-xl border border-border flex items-center justify-between text-text-main font-bold hover:scale-[1.02] transition-all cursor-pointer truncate">{p.title}<CheckCircle2 size={12} className="text-slate-200" /></div>))}</div></motion.div>
          ))}
        </div>
        <div className="bg-card-bg border border-border rounded-[2rem] p-8 space-y-8 flex flex-col">
          <div className="flex items-center gap-3"><div className="p-3 bg-blue-50 dark:bg-blue-900/40 text-accent rounded-xl"><Zap size={24} /></div><h3 className="text-lg font-bold text-text-main">Coherence Mesh</h3></div>
          <div className="space-y-6 flex-1">
            {[{ label: 'Relational Integrity', val: progress.coherenceScore }, { label: 'Market ROI Focus', val: progress.roiScore }, { label: 'Execution Focus', val: progress.focusScore }].map(m => (
              <div key={m.label} className="p-5 bg-bg-secondary rounded-2xl border border-border">
                <div className="flex justify-between mb-4"><p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{m.label}</p><span className="text-[10px] font-black uppercase text-accent">{m.val}%</span></div>
                <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${m.val}%` }} className="h-full bg-accent rounded-full" /></div>
              </div>
            ))}
          </div>
          <div className="p-6 bg-accent/10 border border-accent/20 rounded-2xl space-y-2"><div className="flex items-center gap-2 text-accent"><Target size={18} /><h4 className="text-[10px] font-black uppercase tracking-widest">Strategic Advice</h4></div><p className="text-xs text-text-muted leading-relaxed font-medium">{insights[0]?.description || "Your alignment is satisfactory. Keep linking your items to maintain momentum."}</p></div>
        </div>
      </div>
    </div>
  );
};

/**
 * 6. PROGRESSION BUILDER
 */
export const ProgressPage: React.FC = () => {
  const { progress, challenges } = useApp();
  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="flex justify-between items-end"><div><h2 className="text-3xl font-black text-text-main tracking-tight">Progression Builder</h2><p className="text-text-muted mt-1 font-medium">Prestige is earned through consistency.</p></div><div className="text-right bg-card-bg border border-border p-4 rounded-2xl"><p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Accumulated XP</p><p className="text-4xl font-black text-text-main tabular-nums">{progress.xp}</p></div></div>
      <div className="bg-card-bg border border-border rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-10">
        <div className="w-32 h-32 rounded-full border-4 border-bg-secondary flex items-center justify-center relative"><span className="text-5xl font-black text-accent">{progress.level}</span><div className="absolute -bottom-2 bg-text-main px-4 py-1 rounded-lg text-[9px] font-black text-bg uppercase">Level</div></div>
        <div className="flex-1 space-y-6 w-full"><div><h3 className="text-xl font-bold text-text-main mb-3">Level {progress.level} Visionary</h3><div className="h-4 w-full bg-bg-secondary rounded-full overflow-hidden p-1 border border-border"><motion.div initial={{ width: 0 }} animate={{ width: `${(progress.xp % 500) / 5}%` }} className="h-full bg-accent rounded-full shadow-lg" /></div><div className="flex justify-between mt-3 text-[10px] font-black text-text-muted uppercase tracking-widest"><span>{progress.xp % 500} / 500 XP</span><span>Next Lvl: {progress.level + 1}</span></div></div></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.map((challenge, i) => (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} key={challenge.id} className={`p-6 rounded-2xl border ${challenge.status === 'completed' ? 'bg-emerald-50/50 border-emerald-100 text-emerald-700' : 'bg-card-bg border-border text-text-muted'}`}><div className="flex justify-between items-start mb-6"><div className="p-2.5 rounded-lg font-black text-[10px] bg-bg-tertiary">{challenge.status === 'completed' ? <CheckCircle2 size={16} /> : `+${challenge.xpReward} XP`}</div><Star size={14} className={challenge.status === 'completed' ? 'text-emerald-500 fill-emerald-500/20' : 'text-slate-200'} /></div><h4 className={`font-black mb-2 uppercase text-sm ${challenge.status === 'completed' ? 'text-emerald-700' : 'text-text-main'}`}>{challenge.title}</h4><p className="text-[11px] leading-relaxed opacity-70 font-medium">{challenge.description}</p></motion.div>
        ))}
      </div>
    </div>
  );
};

/**
 * 7. AUTH SCREEN
 */
export const AuthScreen: React.FC = () => {
  const { login, theme } = useApp();
  const [loading, setLoading] = useState(false);
  const handleLogin = async (id: any) => { setLoading(true); try { await login(id); } finally { setLoading(false); } };
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6 relative"><div className="absolute top-8 right-8"><ThemeToggle /></div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px] bg-white dark:bg-card-bg p-10 rounded-[2.5rem] shadow-2xl border border-border">
        <div className="flex flex-col items-center mb-10"><div className="text-center font-black text-2xl tracking-tighter text-text-main">AtlasCore</div><p className="text-[8px] font-black text-text-muted uppercase tracking-[0.3em] mt-1">Clarity in Every Decision</p></div>
        <div className="text-center mb-8"><h2 className="text-2xl font-black text-text-main mb-2">Build strategic clarity</h2><p className="text-text-muted text-sm font-medium">Join or log in to manage your workspace.</p></div>
        <div className="space-y-4">
          <button onClick={() => handleLogin('google')} className="w-full h-[64px] flex items-center justify-center gap-4 bg-[#4285F4] text-white rounded-2xl font-black hover:opacity-90 transition-all font-sans">Continue with Google</button>
          <button onClick={() => handleLogin('github')} className="w-full h-[64px] flex items-center justify-center gap-4 bg-[#181717] text-white rounded-2xl font-black hover:opacity-90 transition-all font-sans">Continue with GitHub</button>
          <button onClick={() => handleLogin('guest')} className="w-full py-4 text-xs font-black text-text-muted hover:text-accent transition-colors flex items-center justify-center gap-2">Start as Guest</button>
        </div>
      </motion.div>
    </div>
  );
};

/**
 * 8. ABOUT & CONTACT
 */
export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto space-y-16 py-8">
    <div className="text-center space-y-4"><h2 className="text-4xl font-black text-text-main tracking-tight">About AtlasCore</h2><p className="text-xl text-text-muted font-medium">Transforming creative chaos into strategic clarity.</p></div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="p-8 bg-card-bg border border-border rounded-3xl space-y-4"><div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-accent w-fit rounded-2xl"><Target size={24} /></div><h3 className="text-xl font-bold text-text-main">Our Mission</h3><p className="text-text-muted leading-relaxed font-medium">AtlasCore is an intelligence workspace built for founders. We bridge the gap between ideas and concrete projects.</p></div>
      <div className="p-8 bg-card-bg border border-border rounded-3xl space-y-4"><div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 w-fit rounded-2xl"><Zap size={24} /></div><h3 className="text-xl font-bold text-text-main">Strategic Intelligence</h3><p className="text-text-muted leading-relaxed font-medium">We believe productivity is about doing the right things. Our engine analyzes ROI across your entire project landscape.</p></div>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-12">
      <div className="text-center space-y-4"><h2 className="text-3xl font-black text-text-main tracking-tight">Get in Touch</h2><p className="text-sm text-text-muted max-w-lg mx-auto">Have a question? We're here to help you scale.</p></div>
      <div className="max-w-xl mx-auto">
        {sent ? <div className="p-12 text-center bg-emerald-50 border border-emerald-100 rounded-3xl"><h3 className="text-2xl font-black text-emerald-700">Message Sent!</h3><p className="text-emerald-700/60 mt-2">Team will respond within 24h.</p></div> : (
          <form className="bg-card-bg border border-border rounded-3xl p-8 space-y-6" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <div className="space-y-4"><input placeholder="Your Name" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm text-text-main" /><input placeholder="Email@example.com" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm text-text-main" /><textarea rows={5} placeholder="Your Message" className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm text-text-main resize-none" /></div>
            <button type="submit" className="w-full bg-text-main text-bg py-4 rounded-xl font-black flex items-center justify-center gap-3 hover:bg-accent transition-all">Send Message <Send size={18} /></button>
          </form>
        )}
      </div>
    </div>
  );
};
