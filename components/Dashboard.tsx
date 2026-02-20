
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AccountData, MetricCategory } from '../types';
import MetricCard from './MetricCard';

interface DashboardProps {
  account: AccountData;
  dateRange: { start: string; end: string };
  updateDate: (field: 'start' | 'end', val: string) => void;
  visibleMetricIds: Set<string>;
  toggleMetric: (id: string) => void;
  onPresentEdit: () => void;
  onPresentView: () => void;
  onGenerateSummary: () => void;
  onUpdateGoals: (goals: string[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  account, 
  dateRange,
  updateDate,
  visibleMetricIds, 
  toggleMetric, 
  onPresentEdit,
  onPresentView,
  onGenerateSummary,
  onUpdateGoals
}) => {
  const categories: MetricCategory[] = [
    'Revenue & Growth',
    'Operational Health',
    'Platform Adoption',
    'Onboarding & Journey',
    'Support & Health'
  ];

  const groupedMetrics = categories.reduce((acc, cat) => {
    acc[cat] = account.metrics.filter(m => m.category === cat);
    return acc;
  }, {} as Record<MetricCategory, typeof account.metrics>);

  const stages = ['Onboarding', 'Implementation', 'Adoption', 'Optimization', 'Expansion'];
  const currentStageIndex = stages.indexOf(account.journeyStage);

  const getHealthColor = (score: number) => {
    if (score >= 7.5) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 4.5) return 'text-amber-500 dark:text-amber-400';
    return 'text-rose-500 dark:text-rose-400';
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="soft-card p-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm transition-all">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary text-[10px] font-bold uppercase tracking-wider rounded-md border border-brand-primary/20">
                {account.tier} Tier
              </span>
              <span className="text-slate-400 dark:text-slate-500 text-xs font-semibold">{account.industry}</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">{account.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 text-base font-medium leading-relaxed max-w-3xl">{account.summary}</p>
            
            <div className="pt-4">
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Journey Progress (via Planhat)</span>
                <span className="text-xs font-bold text-brand-primary">{account.journeyStage}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full flex gap-1 overflow-hidden">
                {stages.map((_, i) => (
                  <div key={i} className={`flex-1 transition-all duration-700 ${i <= currentStageIndex ? 'bg-brand-primary' : 'bg-slate-200 dark:bg-slate-700 opacity-50'}`} />
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-4 min-w-[240px]">
            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
              <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Health Index</div>
              <div className={`text-5xl font-black ${getHealthColor(account.healthScore)}`}>
                {account.healthScore.toFixed(1)}<span className="text-sm opacity-40 ml-1">/10</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={onGenerateSummary} className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-[10px] uppercase tracking-wider border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                Email
              </button>
              <button onClick={onPresentEdit} className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-[10px] uppercase tracking-wider border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
                Edit
              </button>
            </div>
            <button onClick={onPresentView} className="w-full py-4 bg-brand-primary text-white rounded-xl font-bold text-sm shadow-xl shadow-brand-primary/20 dark:shadow-none hover:opacity-95 transition-all flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
              Launch Presentation
            </button>
          </div>
        </div>
      </div>

      <div className="glass dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 no-print transition-all">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Period Start</span>
              <input type="date" max={dateRange.end} value={dateRange.start} onChange={(e) => updateDate('start', e.target.value)} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 outline-none hover:border-brand-primary/40 dark:hover:border-brand-primary/40 transition-colors" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Period End</span>
              <input type="date" min={dateRange.start} value={dateRange.end} onChange={(e) => updateDate('end', e.target.value)} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 outline-none hover:border-brand-primary/40 dark:hover:border-brand-primary/40 transition-colors" />
            </div>
          </div>
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-50 dark:bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-700">
            Source: Unified n8n Flow
          </div>
        </div>
      </div>

      <section className="space-y-12">
        {categories.map(category => (
          groupedMetrics[category]?.length > 0 && (
            <div key={category} className="space-y-6">
              <div className="flex items-center gap-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-md">{category}</span>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupedMetrics[category].map(metric => (
                  <MetricCard 
                    key={metric.id} 
                    metric={metric} 
                    isCustomizable={true} 
                    isVisible={visibleMetricIds.has(metric.id)} 
                    onToggle={() => toggleMetric(metric.id)} 
                  />
                ))}
              </div>
            </div>
          )
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="soft-card p-10 flex flex-col bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-all">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Strategic Roadmap</h3>
            <button onClick={() => onUpdateGoals([...account.strategicGoals, "New Strategic Pillar"])} className="w-9 h-9 bg-slate-50 dark:bg-slate-800 text-brand-primary rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700 transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
            </button>
          </div>
          <div className="space-y-4">
            {account.strategicGoals.map((goal, idx) => (
              <div key={idx} className="group relative">
                <textarea 
                  value={goal} 
                  onChange={(e) => {
                    const next = [...account.strategicGoals];
                    next[idx] = e.target.value;
                    onUpdateGoals(next);
                  }} 
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-brand-primary/40 rounded-xl p-5 pr-12 text-sm font-semibold text-slate-700 dark:text-slate-300 outline-none transition-all resize-none min-h-[80px]" 
                />
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-all">
          <div className="mb-8">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Platform Adoption</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">Real-time engagement derived from the n8n Pipeline.</p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={account.usageHistory}>
                <defs>
                  <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:opacity-10" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#fff' }} itemStyle={{ color: '#000' }} />
                <Area type="monotone" dataKey="activeUsers" stroke="var(--brand-primary)" strokeWidth={3} fill="url(#usageGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
