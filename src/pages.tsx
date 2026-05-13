import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Target, Briefcase, Lightbulb, Trash2, Calendar, Pencil, 
  Zap, LayoutGrid, Scale, HelpCircle, Target as TargetIcon, ArrowRight,
  TrendingUp, Sparkles, CheckCircle2, ChevronRight, AlertCircle, Focus,
  Layout, Monitor, Github, Send, MessageSquare, Mail, User, Star, Lock, Trophy,
  X, Link, BadgeCheck, Users
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';
import { useApp } from './App';
import { Tooltip, ThemeToggle, MetricCard } from './components';
import { 
  getRecommendedNextAction, getHighlights, getFocusProject, getProgressionStatus, calculateROI 
} from './logic';
import { Importance, Urgency } from './types';

/**
 * 1. DASHBOARD
 */
export const Dashboard: React.FC = () => {
  const { user, progress, insights, goals, projects, ideas, setSelectedEntity, progression, setActiveTab, toggleFocusMode, friends } = useApp();
  
  const nextAction = React.useMemo(() => 
    getRecommendedNextAction({ progress, insights, goals, projects, ideas, progression, user: null } as any),
    [progress, insights, goals, projects, ideas, progression]
  );
  
  const highlights = React.useMemo(() => 
    getHighlights({ projects, insights, ideas, goals } as any),
    [projects, insights, ideas, goals]
  );
  
  const mainStats = [
    { id: 'strategicScore', icon: Target, color: 'text-accent' },
    { id: 'coherenceScore', icon: Scale, color: 'text-emerald-500' },
    { id: 'focusScore', icon: Zap, color: 'text-amber-500' },
  ];

  return (
    <div className="space-y-8 md:space-y-12 max-w-7xl mx-auto pb-20">
      {/* Header & Quick Sync */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-4xl font-black text-text-main tracking-tight leading-tight">
            {user?.name ? user.name.split(' ')[0] : 'Operator'}
            <span className="text-text-muted font-medium ml-3 text-lg">— Execution Center</span>
          </h1>
          <p className="text-text-muted text-xs sm:text-base font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Precision status: 
            <span className="text-text-main font-bold">Optimal</span>
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="flex gap-1.5 p-1 bg-bg-secondary rounded-2xl border border-border">
            <Tooltip content="Level of strategic mastery.">
              <div className="stat-pill px-4 py-2 bg-card-bg border border-border rounded-xl flex flex-col items-center min-w-[70px]">
                <span className="text-[10px] font-black text-text-muted mb-0.5">LVL</span>
                <span className="text-sm font-black text-accent">{progress.level}</span>
              </div>
            </Tooltip>
            <Tooltip content="Daily execution momentum.">
              <div className="stat-pill px-4 py-2 bg-card-bg border border-border rounded-xl flex flex-col items-center min-w-[70px]">
                <span className="text-[10px] font-black text-text-muted mb-0.5">STREAK</span>
                <div className="flex items-center gap-1">
                  <span className="text-[#FF5C00]">🔥</span>
                  <span className="text-sm font-black text-text-main">{progress.streak}</span>
                </div>
              </div>
            </Tooltip>
          </div>
          <button 
            onClick={toggleFocusMode} 
            className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-text-main text-bg h-[60px] px-8 rounded-2xl font-black hover:bg-accent hover:text-white transition-all shadow-xl shadow-black/10 text-sm whitespace-nowrap group"
          >
            <Focus size={18} className="group-hover:rotate-90 transition-transform" /> 
            Deep Focus Mode
          </button>
        </div>
      </div>

      {/* Main Intel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
        
        {/* Left Column: Recommendations & Action */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mainStats.map((stat) => (
              <MetricCard key={stat.id} {...stat} />
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} 
            className="bg-card-bg border border-border rounded-3xl p-8 relative overflow-hidden shadow-sm"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full -mr-32 -mt-32 blur-3xl hidden sm:block" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent rounded-full text-[9px] font-black uppercase tracking-widest border border-accent/20">
                  Strategic Recommendation
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-text-main tracking-tight mb-2">{nextAction.title}</h3>
                  <p className="text-text-muted text-sm sm:text-base font-medium max-w-xl leading-relaxed">{nextAction.description}</p>
                </div>
              </div>
              <button 
                onClick={() => { 
                  if (nextAction.actionTab === 'focus') toggleFocusMode();
                  else if (nextAction.actionTab) setActiveTab(nextAction.actionTab); 
                }} 
                className="w-full md:w-auto px-8 h-[60px] bg-accent text-white font-black rounded-2xl hover:scale-105 transition-all shadow-2xl flex items-center justify-center gap-3 text-sm"
              >
                {nextAction.actionLabel} <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Best Opportunity */}
            <div className="bg-card-bg border border-border p-6 rounded-3xl group relative overflow-hidden hover:border-emerald-500/30 transition-all">
              <div className="flex items-center gap-2 text-emerald-500 mb-4">
                <TrendingUp size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Growth Engine</span>
              </div>
              {highlights.bestOpportunity ? (
                <div className="space-y-3">
                  <h4 className="font-bold text-text-main text-sm truncate">{highlights.bestOpportunity.project.title}</h4>
                  <p className="text-[10px] text-text-muted line-clamp-2 leading-relaxed">{highlights.bestOpportunity.explanation}</p>
                  <button onClick={() => setSelectedEntity({ type: 'project', id: highlights.bestOpportunity!.project.id })} className="text-[10px] font-black uppercase text-accent tracking-[0.2em] flex items-center gap-2 hover:translate-x-2 transition-transform pt-2">
                    Inspect <ChevronRight size={14} />
                  </button>
                </div>
              ) : <p className="text-xs text-text-muted italic">Identifying levers...</p>}
            </div>

            {/* Biggest Barrier */}
            <div className={`bg-card-bg border border-border p-6 rounded-3xl group relative overflow-hidden transition-all ${highlights.biggestProblem ? 'hover:border-red-500/30' : 'hover:border-accent/30'}`}>
              <div className={`flex items-center gap-2 mb-4 ${highlights.biggestProblem ? 'text-red-500' : 'text-accent'}`}>
                <AlertCircle size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">System Friction</span>
              </div>
              {highlights.biggestProblem ? (
                <div className="space-y-3">
                  <h4 className="font-bold text-text-main text-sm truncate">{highlights.biggestProblem.title}</h4>
                  <p className="text-[10px] text-text-muted line-clamp-2 leading-relaxed">{highlights.biggestProblem.explanation}</p>
                </div>
              ) : <p className="text-xs text-text-muted italic">Monitoring signals...</p>}
            </div>

            {/* Strategic Evolution Chart */}
            <div className="bg-card-bg border border-border p-6 rounded-3xl flex flex-col min-w-0">
               <div className="flex items-center gap-2 text-blue-500 mb-4">
                <Monitor size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Evolution</span>
              </div>
              <div className="flex-1 h-[60px] w-full">
                {progression.length < 2 ? (
                   <div className="h-full flex items-center justify-center text-[10px] text-text-muted italic">...</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={progression.slice(-10)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.3} />
                      <XAxis dataKey="timestamp" hide />
                      <RechartsTooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                             const data = payload[0].payload as any;
                             return (
                               <div className="bg-tooltip-bg border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-md">
                                 <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-1">{new Date(data.timestamp).toLocaleDateString()}</p>
                                 <p className="text-xl font-black text-white">{data.strategicScore}</p>
                                 <p className="text-[10px] text-accent font-bold mt-1 max-w-[120px] leading-tight">
                                   {data.reason || getProgressionStatus(progression)}
                                 </p>
                               </div>
                             );
                          }
                          return null;
                        }}
                      />
                      <Line type="monotone" dataKey="strategicScore" stroke="var(--color-accent)" strokeWidth={3} dot={{ r: 4, fill: 'var(--color-accent)', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[9px] font-black text-text-muted uppercase tracking-widest">Performance Path</span>
                <div className="flex items-center gap-1 text-[9px] font-black text-emerald-500">
                  <TrendingUp size={10} /> IMPROVING
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Social Ranking & Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card-bg border border-border rounded-[2rem] p-6 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-sm uppercase tracking-widest text-text-main flex items-center gap-2">
                <Trophy size={16} className="text-amber-500" /> Consistency
              </h3>
              <button onClick={() => setActiveTab('progress')} className="text-[9px] font-black text-accent uppercase hover:underline">Global</button>
            </div>
            
            <div className="space-y-4">
              <p className="text-[10px] font-bold text-text-muted tracking-widest mb-2 uppercase">Execution Leaders</p>
              
              {/* My Score in ranking */}
              <div className="flex items-center gap-3 p-3 bg-accent/10 rounded-2xl border border-accent/20 ring-1 ring-accent/10">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-[10px] font-black text-white shadow-lg">ME</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-text-main truncate">Mohammed</p>
                  <p className="text-[9px] text-accent font-bold uppercase tracking-tight">Level {progress.level}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-accent">{progress.strategicScore}</p>
                  <p className="text-[8px] text-text-muted font-black uppercase">SS</p>
                </div>
              </div>

              {friends.map((friend, i) => (
                <div key={friend.id} className="flex items-center gap-3 p-3 hover:bg-bg-secondary rounded-2xl transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-sm ${i === 0 ? 'bg-amber-400' : 'bg-bg-tertiary text-text-muted'}`}>
                    {friend.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-text-main truncate">{friend.name}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] text-text-muted font-black uppercase tracking-tight">LVL {friend.level}</span>
                      <span className="w-1 h-1 rounded-full bg-text-muted/30" />
                      <span className="text-[9px] text-amber-500 font-bold whitespace-nowrap">🔥 {friend.streak}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-text-main tabular-nums">{friend.strategicScore}</p>
                    <p className="text-[8px] text-text-muted font-black uppercase">SS</p>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => setActiveTab('progress')} className="mt-8 w-full py-4 bg-bg-secondary border border-border rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-accent hover:text-white transition-all">
              Invite Strategist
            </button>
          </div>

          {/* Highlights Mini Card */}
          <div className="bg-bg-secondary/50 border border-border p-6 rounded-[2rem] space-y-4">
             <div className="flex items-center gap-2 text-purple-600 mb-2">
                <Sparkles size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Tactical Snapshot</span>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-card-bg p-3 rounded-xl border border-border">
                  <span className="text-[10px] font-bold text-text-muted">LINKED IDEAS</span>
                  <span className="text-xs font-black text-text-main">{ideas.filter(i => !!i.linkedGoalId || !!i.linkedProjectId).length}</span>
                </div>
                <div className="flex justify-between items-center bg-card-bg p-3 rounded-xl border border-border">
                  <span className="text-[10px] font-bold text-text-muted">AVG IMPACT</span>
                  <span className="text-xs font-black text-text-main">
                    {(projects.reduce((acc, p) => acc + p.impact, 0) / (projects.length || 1)).toFixed(1)}
                  </span>
                </div>
              </div>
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
  const { ideas, goals, projects, addIdea, updateIdea, setSelectedEntity, setNotification } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [newIdea, setNewIdea] = useState({ title: '', description: '', linkedProjectId: '', linkedGoalId: '', importance: 2 as Importance, urgency: 2 as Urgency });
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); if (!newIdea.title.trim()) return;
    addIdea(newIdea); setNotification({ message: 'Idea captured in the lab.', type: 'welcome' });
    setIsAdding(false); setNewIdea({ title: '', description: '', linkedProjectId: '', linkedGoalId: '', importance: 2, urgency: 2 });
  };

  const linkIdea = (ideaId: string, type: 'goal' | 'project', targetId: string) => {
     updateIdea(ideaId, { 
       linkedGoalId: type === 'goal' ? targetId : null, 
       linkedProjectId: type === 'project' ? targetId : null 
     });
     setNotification({ message: 'Strategic link established.', type: 'success' });
  };

  const orphanIdeas = ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId);
  const projectIdeas = ideas.filter(i => !!i.linkedProjectId);
  const goalIdeas = ideas.filter(i => !!i.linkedGoalId);

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-32">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-border pb-8">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black text-text-main tracking-tighter uppercase">Ideas Lab</h2>
          <p className="text-text-muted mt-2 font-medium text-lg italic">"Capturing the semantic residue of tactical potential."</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="bg-purple-600 text-white px-8 h-[60px] rounded-2xl font-black text-sm shadow-xl shadow-purple-600/20 hover:scale-105 transition-all flex items-center gap-3">
          <Plus size={20} /> Capture Concept
        </button>
      </div>

      {isAdding && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card-bg border border-border rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
          <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
            <input 
              autoFocus 
              value={newIdea.title} 
              onChange={e => setNewIdea({...newIdea, title: e.target.value})} 
              placeholder="What's the breakthrough?" 
              className="w-full bg-transparent border-none text-3xl font-black text-text-main placeholder:text-text-muted/20 focus:outline-none" 
            />
            <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-8 border-t border-border">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 bg-bg-secondary border border-border rounded-lg">
                  <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Type</span>
                  <span className="text-[10px] font-black text-text-main">RAW CONCEPT</span>
                </div>
              </div>
              <div className="flex gap-4">
                <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-3 text-text-muted font-bold hover:text-text-main">Cancel</button>
                <button type="submit" className="bg-text-main text-bg px-8 py-3 rounded-xl font-black shadow-xl shadow-black/10 hover:bg-accent hover:text-white transition-all">Store in Lab</button>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {/* Strategic Network Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Connection Clusters */}
        <div className="lg:col-span-8 space-y-12">
          {/* Linked Cluster */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><Link size={16} /></div>
               <h3 className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Strategic Clusters</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {goals.map(goal => {
                 const linked = ideas.filter(i => i.linkedGoalId === goal.id);
                 if (linked.length === 0) return null;
                 return (
                   <div key={goal.id} className="bg-card-bg border border-border p-6 rounded-[2rem] space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                         <div className="w-8 h-8 rounded-full bg-bg border border-border flex items-center justify-center text-accent"><Target size={14} /></div>
                         <span className="text-[11px] font-black text-text-main uppercase truncate">{goal.title}</span>
                      </div>
                      <div className="space-y-2">
                         {linked.map(idea => (
                           <motion.div key={idea.id} onClick={() => setSelectedEntity({ type: 'idea', id: idea.id })} className="p-3 bg-bg-secondary border border-border rounded-xl text-[10px] font-bold text-text-muted hover:border-accent hover:text-text-main transition-colors cursor-pointer flex items-center gap-3 group">
                              <Lightbulb size={12} className="text-purple-500" />
                              <span className="truncate flex-1">{idea.title}</span>
                              <ChevronRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                           </motion.div>
                         ))}
                      </div>
                   </div>
                 );
               })}
               {projects.map(project => {
                 const linked = ideas.filter(i => i.linkedProjectId === project.id);
                 if (linked.length === 0) return null;
                 return (
                   <div key={project.id} className="bg-card-bg border border-border p-6 rounded-[2rem] space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                         <div className="w-8 h-8 rounded-full bg-bg border border-border flex items-center justify-center text-emerald-500"><Briefcase size={14} /></div>
                         <span className="text-[11px] font-black text-text-main uppercase truncate">{project.title}</span>
                      </div>
                      <div className="space-y-2">
                         {linked.map(idea => (
                           <motion.div key={idea.id} onClick={() => setSelectedEntity({ type: 'idea', id: idea.id })} className="p-3 bg-bg-secondary border border-border rounded-xl text-[10px] font-bold text-text-muted hover:border-accent hover:text-text-main transition-colors cursor-pointer flex items-center gap-3 group">
                              <Lightbulb size={12} className="text-purple-500" />
                              <span className="truncate flex-1">{idea.title}</span>
                              <ChevronRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                           </motion.div>
                         ))}
                      </div>
                   </div>
                 );
               })}
            </div>
          </div>

          {/* Orphan Ideas Section */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-red-500/10 text-red-500 rounded-lg"><AlertCircle size={16} /></div>
                 <h3 className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">Isolated Concepts</h3>
              </div>
              <span className="text-[9px] font-black text-red-500 bg-red-500/10 px-3 py-1 rounded-full">{orphanIdeas.length} UNLINKED</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
               {orphanIdeas.map((idea, i) => (
                 <motion.div 
                   key={idea.id}
                   initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                   onClick={() => setSelectedEntity({ type: 'idea', id: idea.id })}
                   className="bg-bg-tertiary/40 border border-border border-dashed p-6 rounded-3xl group cursor-pointer hover:border-purple-500/40 hover:bg-card-bg transition-all relative overflow-hidden"
                 >
                    <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg w-fit mb-6"><Lightbulb size={16} /></div>
                    <h4 className="text-[11px] font-black text-text-main uppercase tracking-tight leading-tight line-clamp-3 mb-4">{idea.title}</h4>
                    
                    {/* Fast Link UI */}
                    <div className="pt-4 border-t border-border mt-auto flex items-center gap-2 overflow-x-auto custom-scrollbar no-scrollbar scroll-smooth">
                       <button onClick={(e) => { e.stopPropagation(); }} className="p-1 px-2 bg-bg-secondary border border-border rounded-lg text-[8px] font-black text-text-muted hover:text-accent hover:border-accent flex-shrink-0 transition-all">LINK TO GOAL</button>
                       <button onClick={(e) => { e.stopPropagation(); }} className="p-1 px-2 bg-bg-secondary border border-border rounded-lg text-[8px] font-black text-text-muted hover:text-emerald-500 hover:border-emerald-500 flex-shrink-0 transition-all">LINK TO PROJECT</button>
                    </div>
                 </motion.div>
               ))}
               {orphanIdeas.length === 0 && (
                 <div className="col-span-full py-12 flex flex-col items-center justify-center border border-dashed border-border rounded-[2rem] bg-bg-secondary/20">
                    <CheckCircle2 size={32} className="text-emerald-500 mb-4 opacity-20" />
                    <p className="text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Zero strategic leakage detected.<br/>Every idea is a directional signal.</p>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-card-bg border border-border rounded-[3rem] p-8 shadow-sm flex flex-col gap-8 h-fit">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-accent/10 text-accent rounded-2xl"><Sparkles size={20} /></div>
                 <h3 className="text-xl font-black text-text-main">Lab Insights</h3>
              </div>
              
              <div className="space-y-6">
                <div className="p-5 bg-bg-secondary rounded-2xl border border-border space-y-2">
                   <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Coherence Logic</p>
                   <p className="text-xs text-text-muted leading-relaxed font-medium capitalize">
                     "Linking isolated ideas to your north star goals increases your strategic score by approximately +4 points per connection."
                   </p>
                </div>

                <div className="p-5 bg-purple-600 rounded-3xl text-white space-y-4 shadow-xl shadow-purple-600/20 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                   <h4 className="text-xs font-black uppercase tracking-widest relative z-10 flex items-center gap-2"><Lightbulb size={14} /> Optimization Route</h4>
                   <p className="text-[11px] font-black leading-relaxed relative z-10">
                     {orphanIdeas.length > 0 
                       ? `You have ${orphanIdeas.length} orphan ideas. Your executive clarity is currently reduced by roughly ${orphanIdeas.length * 2}%.`
                       : `Your ideas are perfectly mapped. This creates a dense strategic mesh for optimal decision making.`}
                   </p>
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest pl-2 border-l-2 border-accent">Why linking matters?</p>
                  <div className="grid grid-cols-1 gap-2">
                     {[
                       'Reduces cognitive friction',
                       'Increases strategic coherence',
                       'Maps long-term intuition',
                       'Eliminates project drift'
                     ].map(t => (
                       <div key={t} className="flex items-center gap-3 px-2 py-1">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          <span className="text-[10px] font-bold text-text-main">{t}</span>
                       </div>
                     ))}
                  </div>
                </div>
              </div>
           </div>

           {/* Empty State Education */}
           <div className="p-8 bg-bg-tertiary/40 border border-border border-dashed rounded-[3rem] space-y-4 text-center">
              <Plus size={32} className="mx-auto text-text-muted opacity-20 mb-4" />
              <h4 className="text-[10px] font-black text-text-muted uppercase tracking-widest">The Science of Ideation</h4>
              <p className="text-[11px] text-text-muted/60 font-medium leading-relaxed">
                "Isolated ideas are noise. Linked ideas are signals. Strategy is the process of turning signals into executable projects."
              </p>
           </div>
        </div>

      </div>
    </div>
  );
};

/**
 * 5. STRATEGY MATRIX
 */
import { getProjectQuadrant } from './logic';

export const StrategyPage: React.FC = () => {
  const { projects, progress, insights, setSelectedEntity, goals, ideas } = useApp();
  
  const analyzedProjects = projects.map(p => ({
    ...p,
    analysis: getProjectQuadrant(p, goals)
  }));

  const categories = [
    { title: 'High Impact / High Urgency', subtitle: 'Execute Immediately', quadrant: 'Execute Immediately', color: 'emerald', icon: Zap },
    { title: 'High Impact / Low Urgency', subtitle: 'Strategic Planning', quadrant: 'Strategic Planning', color: 'blue', icon: Calendar },
    { title: 'Low Impact / High Urgency', subtitle: 'Delegate or Automate', quadrant: 'Delegate or Automate', color: 'amber', icon: Users },
    { title: 'Low Impact / Low Urgency', subtitle: 'Minimize or Eliminate', quadrant: 'Minimize or Eliminate', color: 'slate', icon: Trash2 },
  ];

  const getColorClasses = (color: string) => {
    switch(color) {
      case 'emerald': return 'border-emerald-500/20 bg-emerald-500/5 text-emerald-500';
      case 'blue': return 'border-blue-500/20 bg-blue-500/5 text-blue-500';
      case 'amber': return 'border-amber-500/20 bg-amber-500/5 text-amber-500';
      default: return 'border-border bg-bg-secondary text-text-muted';
    }
  };

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-32">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-border pb-8">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black text-text-main tracking-tighter uppercase">Strategy Matrix</h2>
          <p className="text-text-muted mt-2 font-medium text-lg">The chessboard of high-performance execution.</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Operational Clarity</p>
            <p className="text-4xl font-black text-text-main">{progress.coherenceScore}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Matrix Grid */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat, i) => {
            const items = analyzedProjects.filter(p => p.analysis.quadrant === cat.quadrant);
            return (
              <motion.div 
                key={cat.title}
                initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                className={`p-8 rounded-[2.5rem] border flex flex-col min-h-[350px] shadow-sm relative overflow-hidden group ${getColorClasses(cat.color)}`}
              >
                <div className="flex items-start justify-between mb-6 relative z-10">
                  <div className="space-y-1">
                    <h3 className="font-black uppercase tracking-widest text-[10px] opacity-60">{cat.title}</h3>
                    <p className="text-lg font-black text-text-main tracking-tight">{cat.subtitle}</p>
                  </div>
                  <cat.icon size={20} className="opacity-40" />
                </div>
                
                <div className="flex-1 space-y-3 relative z-10 overflow-y-auto pr-2 custom-scrollbar">
                  {items.length > 0 ? items.map(p => (
                    <motion.div 
                      key={p.id} 
                      whileHover={{ x: 4 }}
                      onClick={() => setSelectedEntity({ type: 'project', id: p.id })}
                      className="group/item flex flex-col gap-2"
                    >
                      <div className="text-xs bg-bg-secondary/80 backdrop-blur-sm p-4 rounded-2xl border border-border flex items-center justify-between text-text-main font-bold hover:border-accent/40 transition-all cursor-pointer">
                        <span className="truncate flex-1">{p.title}</span>
                        <ChevronRight size={14} className="text-text-muted opacity-0 group-hover/item:opacity-100 transition-opacity" />
                      </div>
                      <div className="px-4 opacity-0 group-hover/item:opacity-100 transition-opacity h-0 group-hover/item:h-auto overflow-hidden">
                        <p className="text-[10px] font-medium text-text-muted leading-tight border-l-2 border-accent pl-2 py-1">
                          {p.analysis.reason}
                        </p>
                      </div>
                    </motion.div>
                  )) : (
                    <div className="h-full flex items-center justify-center border border-dashed border-text-muted/20 rounded-2xl">
                      <p className="text-[10px] font-bold text-text-muted/40 uppercase tracking-widest">No entries in this quadrant</p>
                    </div>
                  )}
                </div>

                {/* Decorative accent */}
                <div className={`absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-3xl opacity-20 pointer-events-none bg-current hidden sm:block`} />
              </motion.div>
            );
          })}
        </div>

        {/* Intelligence Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-card-bg border border-border rounded-[3rem] p-10 shadow-sm flex flex-col h-fit relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 blur-3xl hidden sm:block" />
            
            <div className="flex items-center gap-4 mb-10 relative z-10">
              <div className="p-4 bg-accent/10 text-accent rounded-2xl border border-accent/20 shadow-xl shadow-accent/5">
                <Scale size={24} />
              </div>
              <h3 className="text-xl font-black text-text-main tracking-tight">Coherence Mesh</h3>
            </div>

            <div className="space-y-10 flex-1 relative z-10 mb-10">
              {[
                { label: 'Relational Integrity', val: progress.coherenceScore, icon: Link, desc: 'Balance of goals vs projects' },
                { label: 'Market ROI Ratio', val: progress.roiScore, icon: TrendingUp, desc: 'Efficiency of resource allocation' },
                { label: 'Execution Intensity', val: progress.focusScore, icon: Zap, desc: 'Adherence to deep work focus' }
              ].map(m => (
                <div key={m.label} className="group">
                  <div className="flex justify-between items-end mb-3">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] flex items-center gap-2 group-hover:text-accent transition-colors">
                        <m.icon size={12} /> {m.label}
                      </p>
                      <p className="text-[9px] text-text-muted font-medium opacity-60 leading-tight">{m.desc}</p>
                    </div>
                    <span className="text-sm font-black text-text-main tabular-nums">{m.val}%</span>
                  </div>
                  <div className="h-2 w-full bg-bg-secondary rounded-full overflow-hidden p-0.5 border border-border">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${m.val}%` }} 
                      className="h-full bg-accent rounded-full shadow-[0_0_10px_rgba(37,99,235,0.2)]" 
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 bg-text-main rounded-[2rem] space-y-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-full h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <div className="flex items-center gap-3 text-bg mb-2 relative z-10">
                <Target size={20} />
                <h4 className="text-xs font-black uppercase tracking-widest">Active Strategy Advice</h4>
              </div>
              <p className="text-xs text-bg/80 leading-relaxed font-black relative z-10">
                {insights.length > 0 
                  ? insights[0].description 
                  : projects.length > 0 
                    ? "Operational coherence is high. Continue leveraging goal-linked projects to maintain your execution velocity."
                    : "No active projects detected. Link your ideas to goals to generate strategic momentum."}
              </p>
            </div>
          </div>

          <div className="p-8 bg-bg-tertiary/40 border border-border border-dashed rounded-[2.5rem] space-y-4">
             <div className="flex items-center gap-2 text-text-muted/60 mb-2">
                <Monitor size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">System Log</span>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-bold text-text-muted">
                  <span>UNLINKED NODES</span>
                  <span className={ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId).length > 0 ? 'text-red-500' : 'text-emerald-500'}>
                    {ideas.filter(i => !i.linkedProjectId && !i.linkedGoalId).length} DETECTED
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold text-text-muted">
                  <span>EXECUTION VELOCITY</span>
                  <span className="text-emerald-500">
                    {progress.focusScore > 70 ? 'PEAK' : progress.focusScore > 40 ? 'STABLE' : 'LOW'}
                  </span>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 6. PROGRESSION BUILDER
 */
export const ProgressPage: React.FC = () => {
  const { progress, challenges, setActiveTab, badges, weeklyReports } = useApp();
  const [showRoadmap, setShowRoadmap] = useState(false);

  const levels = [
    { lvl: 1, name: 'Visionary', min: 0, max: 499, description: 'Capable of seeing possibilities.' },
    { lvl: 2, name: 'Builder', min: 500, max: 999, description: 'Translating vision into structures.' },
    { lvl: 3, name: 'Strategist', min: 1000, max: 1999, description: 'Mastering the art of alignment.' },
    { lvl: 4, name: 'Architect', min: 2000, max: 3499, description: 'Designing complex execution meshes.' },
    { lvl: 5, name: 'Mastermind', min: 3500, max: Infinity, description: 'Unified strategic consciousness.' },
  ];

  const currentLevelInfo = levels.find(l => progress.level === l.lvl) || levels[0];
  const nextLevelInfo = levels.find(l => l.lvl === progress.level + 1);

  const calculateProgress = () => {
    if (progress.level >= 5) return 100;
    const range = currentLevelInfo.max - currentLevelInfo.min + 1;
    return Math.min(Math.max(((progress.xp - currentLevelInfo.min) / range) * 100, 0), 100);
  };

  const xpNeeded = nextLevelInfo ? nextLevelInfo.min - progress.xp : 0;

  // Mocking badges since they might not be initialized yet
  const displayBadges = badges.length > 0 ? badges : [
    { id: 'b1', title: 'ROI Architect', description: 'Impact/Effort ratio > 2.5', icon: '🏆', category: 'strategy', rarity: 'rare', unlockedAt: Date.now() },
    { id: 'b2', title: 'Deep Executor', description: '10 Focus sessions completed', icon: '⚡', category: 'execution', rarity: 'common', unlockedAt: Date.now() },
    { id: 'b3', title: 'Clarity Master', description: 'Zero unlinked ideas in Lab', icon: '💎', category: 'clarity', rarity: 'legendary', unlockedAt: null },
  ];

  return (
    <div className="space-y-12 max-w-6xl mx-auto pb-32">
      {/* Header & Prestige Status */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-border pb-8">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black text-text-main tracking-tighter">Strategic Evolution</h2>
          <p className="text-text-muted mt-2 font-medium text-lg">Prestige is the ultimate signal of operational excellence.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Prestige Level</p>
            <div className="flex items-center gap-2 justify-end">
              {[...Array(3)].map((_, i) => (
                <div key={i} className={`w-3 h-3 rotate-45 border-2 ${i < (progress.prestige || 0) ? 'bg-accent border-accent' : 'border-border'}`} />
              ))}
            </div>
          </div>
          <div className="h-12 w-px bg-border mx-2" />
          <div className="text-right">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Total XP</p>
            <p className="text-4xl font-black text-text-main tabular-nums">{progress.xp}</p>
          </div>
        </div>
      </div>
      
      {/* Level Card */}
      <div className="relative group">
        <motion.div 
          whileHover={{ y: -4 }}
          onClick={() => setShowRoadmap(!showRoadmap)}
          className="bg-card-bg border border-border rounded-[3rem] p-10 flex flex-col md:flex-row items-center gap-12 cursor-pointer shadow-2xl shadow-black/5 hover:border-accent/40 transition-all z-10 relative overflow-hidden"
        >
          {/* Visual Flourish */}
          <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent pointer-events-none" />
          
          <div className="w-40 h-40 rounded-full border-[6px] border-bg-secondary flex items-center justify-center relative bg-white dark:bg-bg-tertiary shadow-2xl">
             <div className="absolute inset-2 border border-accent/20 rounded-full animate-[spin_10s_linear_infinite]" />
            <span className="text-6xl font-black text-accent">{progress.level}</span>
            <div className="absolute -bottom-3 bg-text-main px-6 py-2 rounded-xl text-[10px] font-black text-bg uppercase shadow-xl tracking-widest">Level</div>
          </div>
          
          <div className="flex-1 space-y-8 w-full relative">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-black text-text-main mb-1">Level {progress.level} — {currentLevelInfo.name}</h3>
                  <p className="text-text-muted text-sm font-medium">{currentLevelInfo.description}</p>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-[10px] font-black text-accent bg-accent/10 px-4 py-2 rounded-full border border-accent/20">
                  <Sparkles size={12} /> Roadmap Locked
                </div>
              </div>
              
              <div className="relative pt-4">
                <div className="h-4 w-full bg-bg-secondary rounded-full overflow-hidden p-1 border border-border shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${calculateProgress()}%` }} 
                    className="h-full bg-accent rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)] relative"
                  >
                    <div className="absolute top-0 right-0 h-full w-8 bg-white/10 skew-x-12 animate-pulse" />
                  </motion.div>
                </div>
                <div className="flex justify-between mt-4 text-[11px] font-black text-text-muted uppercase tracking-[0.2em]">
                  <span className="flex items-center gap-1.5"><BadgeCheck size={14} className="text-accent" /> {progress.xp} XP Accumulation</span>
                  {nextLevelInfo ? (
                    <span className="text-accent">{xpNeeded} XP to reach {nextLevelInfo.name}</span>
                  ) : (
                    <span className="text-accent animate-pulse">Prestige Eligible</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Prestige CTA */}
        {progress.level >= 10 && (
          <motion.button 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="mt-6 w-full py-6 bg-text-main text-bg rounded-[2rem] font-black text-lg shadow-2xl hover:bg-accent hover:text-white transition-all overflow-hidden relative group"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 flex items-center justify-center gap-3">
              <Star className="animate-spin-slow" /> INITIATE STRATEGIC PRESTIGE
            </span>
          </motion.button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Badge Gallery */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-text-main tracking-tight uppercase tracking-widest flex items-center gap-3">
              <Trophy size={20} className="text-accent" /> Achievement Badges
            </h3>
            <span className="text-[10px] font-bold text-text-muted bg-bg-secondary px-3 py-1 rounded-full border border-border">
              {displayBadges.filter(b => !!b.unlockedAt).length} / {displayBadges.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {displayBadges.map((badge, i) => (
              <motion.div 
                key={badge.id}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                className={`p-6 rounded-[2rem] border transition-all relative group overflow-hidden ${!!badge.unlockedAt ? 'bg-card-bg border-border' : 'bg-bg-tertiary border-dashed grayscale'}`}
              >
                {badge.rarity === 'legendary' && <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl" />}
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className={`text-4xl filter drop-shadow-lg group-hover:scale-110 transition-transform ${!badge.unlockedAt ? 'opacity-20' : ''}`}>
                    {badge.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-text-main tracking-tight">{badge.title}</h4>
                    <p className="text-[10px] text-text-muted font-medium mt-1 leading-tight">{badge.description}</p>
                  </div>
                  <div className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                    badge.rarity === 'legendary' ? 'text-amber-600 bg-amber-500/10' :
                    badge.rarity === 'epic' ? 'text-purple-600 bg-purple-500/10' :
                    badge.rarity === 'rare' ? 'text-blue-600 bg-blue-500/10' : 'text-text-muted bg-bg-secondary'
                  }`}>
                    {badge.rarity}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="pt-8 border-t border-border">
             <div className="flex items-center gap-3 mb-8">
              <Zap size={20} className="text-amber-500" />
              <h3 className="text-xl font-black text-text-main tracking-tight uppercase tracking-widest">Active Challenges</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {challenges.map((c, i) => (
                <div key={c.id} className={`p-6 rounded-2xl border ${c.status === 'completed' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-card-bg border-border'}`}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[9px] font-black text-accent uppercase tracking-widest">+{c.xpReward} XP Reward</span>
                    {c.status === 'completed' && <CheckCircle2 size={16} className="text-emerald-500" />}
                  </div>
                  <h4 className="font-black text-sm text-text-main mb-1 uppercase tracking-tight">{c.title}</h4>
                  <p className="text-xs text-text-muted font-medium mb-4">{c.description}</p>
                  {c.progress && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-bold text-text-muted uppercase">
                        <span>Progress</span>
                        <span>{Math.round((c.progress.current / c.progress.target) * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden">
                        <div className="h-full bg-accent transition-all duration-1000" style={{ width: `${(c.progress.current / c.progress.target) * 100}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Weekly Report & Coaching */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card-bg border border-border rounded-[2.5rem] p-8 shadow-sm space-y-6 flex flex-col h-fit sticky top-24">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-text-main flex items-center gap-2">
                <Calendar size={18} className="text-accent" /> Weekly Intelligence
              </h3>
              <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase">Cycle 12 Report</p>
            </div>

            <div className="p-5 bg-bg-secondary rounded-2xl space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-medium">Strategic Avg.</span>
                <span className="font-black text-text-main">74.2</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-medium">Discipline Delta</span>
                <span className="font-black text-emerald-500">+12%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted font-medium">Top Lever</span>
                <span className="font-black text-accent">Strategic Mesh</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-black text-accent uppercase tracking-widest flex items-center gap-2">
                <Zap size={12} /> Coach Insight
              </p>
              <div className="p-5 bg-accent/5 border border-accent/20 rounded-2xl">
                <p className="text-xs text-text-muted leading-relaxed font-medium italic">
                  "Your focus on urgent projects is causing a 15% drag on ROI. Pivot 20% of your energy to high-impact strategic goals next week."
                </p>
              </div>
            </div>

            <button className="w-full py-4 bg-text-main text-bg rounded-xl font-black text-xs uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-xl shadow-black/10">
              Download Full Analysis
            </button>
          </div>

          <div className="p-8 bg-bg-tertiary/50 border border-border border-dashed rounded-[2.5rem] space-y-4">
            <h4 className="text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Upcoming Milestones</h4>
            <div className="space-y-4">
              {[
                { title: 'Goal Mastery', level: 12, reward: 'Premium Skin' },
                { title: 'Network Link', level: 15, reward: 'Special Aura' }
              ].map((m, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-card-bg border border-border flex items-center justify-center text-xs font-black text-text-muted group-hover:border-accent group-hover:text-accent transition-colors">
                    {m.level}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-text-main">{m.title}</p>
                    <p className="text-[9px] text-text-muted font-medium">Unlocks: {m.reward}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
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
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px] bg-white dark:bg-card-bg p-10 rounded-[2.5rem] shadow-2xl border border-border">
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
