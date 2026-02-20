
import React from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AccountData, MetricCategory, PresentationConfig, ChartType } from '../types';

interface PresentationProps {
  account: AccountData;
  visibleMetricIds: Set<string>;
  config: PresentationConfig;
  onUpdateConfig: (config: Partial<PresentationConfig>) => void;
  onRestoreDefault: () => void;
  isEditMode: boolean;
  onExit: () => void;
}

const Presentation: React.FC<PresentationProps> = ({ 
  account, 
  visibleMetricIds, 
  config, 
  onUpdateConfig, 
  onRestoreDefault,
  isEditMode, 
  onExit 
}) => {
  const visibleMetrics = account.metrics.filter(m => visibleMetricIds.has(m.id));
  const outcomeCategories: MetricCategory[] = ['Revenue & Growth', 'Client Retention', 'Membership Health'];
  const highImpactMetrics = visibleMetrics.filter(m => outcomeCategories.includes(m.category));
  const otherMetrics = visibleMetrics.filter(m => !outcomeCategories.includes(m.category));

  const renderChart = () => {
    const ChartComponent = config.chartType === 'area' ? AreaChart : config.chartType === 'bar' ? BarChart : LineChart;
    const DataComponent = config.chartType === 'area' ? Area : config.chartType === 'bar' ? Bar : Line;

    return (
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={account.usageHistory}>
          <defs>
            <linearGradient id="presChartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={config.chartColor} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={config.chartColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} dy={20} />
          <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderRadius: '20px', border: 'none', color: '#fff', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
          />
          <DataComponent 
            type="monotone" 
            dataKey="activeUsers" 
            stroke={config.chartColor} 
            strokeWidth={4} 
            fillOpacity={1} 
            fill={config.chartType === 'area' ? "url(#presChartGrad)" : config.chartColor} 
          />
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="fixed inset-0 bg-[#fdfdff] dark:bg-[#020617] z-[100] overflow-hidden flex flex-col selection:bg-brand-primary selection:text-white transition-colors">
      <nav className={`bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-10 py-4 z-[110] shadow-sm flex-shrink-0 flex items-center justify-between transition-all ${isEditMode ? 'h-auto' : 'h-20'}`}>
        <div className="flex items-center gap-6">
          <div className="w-10 h-10 pro-gradient rounded-xl flex items-center justify-center text-white font-black text-xl">S</div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-tight">{account.name}</h2>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {isEditMode ? 'Design Studio' : 'Business Review'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isEditMode ? (
            <>
              <button onClick={onRestoreDefault} className="px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                Reset
              </button>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
              <button onClick={onExit} className="px-6 py-2.5 bg-brand-primary text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-brand-primary/10 dark:shadow-none hover:opacity-90 transition-all">
                Save Design
              </button>
            </>
          ) : (
            <button onClick={onExit} className="px-4 py-2 bg-slate-900 dark:bg-brand-primary text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-800 dark:hover:opacity-90 transition-all">
              Close Presentation
            </button>
          )}
        </div>
      </nav>

      <div className="flex-1 overflow-y-auto z-[100] custom-scroll bg-[#fdfdff] dark:bg-[#020617]">
        <div className="max-w-6xl mx-auto px-10 py-24 space-y-32">
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {isEditMode ? (
              <input value={config.sessionSummary} onChange={(e) => onUpdateConfig({ sessionSummary: e.target.value })} className="inline-block px-4 py-1.5 bg-brand-primary/10 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-brand-primary outline-none border border-brand-primary/20 focus:border-brand-primary" />
            ) : (
              <div className="inline-block px-4 py-1.5 bg-brand-primary/10 rounded-full border border-brand-primary/20">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-primary">{config.sessionSummary}</span>
              </div>
            )}
            
            <div className="space-y-6">
              {isEditMode ? (
                <div className="space-y-4">
                  <input value={config.mainTitle} onChange={(e) => onUpdateConfig({ mainTitle: e.target.value })} className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 focus:border-brand-primary outline-none" />
                  <textarea value={config.subtitle} onChange={(e) => onUpdateConfig({ subtitle: e.target.value })} className="text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-4 focus:border-brand-primary outline-none" rows={2} />
                </div>
              ) : (
                <>
                  <h1 className="text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">{config.mainTitle}</h1>
                  <p className="text-2xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-2xl border-l-4 border-brand-primary/20 pl-8">{config.subtitle}</p>
                </>
              )}
            </div>
          </div>

          <section className="space-y-12 animate-in fade-in duration-1000">
            <div className="flex items-center gap-6">
              <div className="w-1.5 h-10 bg-brand-primary rounded-full"></div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Performance Summary</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="soft-card p-10 bg-brand-primary/10 border-brand-primary/20">
                  <p className="text-brand-primary font-bold uppercase tracking-widest text-[9px] mb-4 opacity-70">Engagement Index</p>
                  <h3 className="text-6xl font-extrabold text-brand-primary tracking-tighter">{account.healthScore.toFixed(1)}<span className="text-lg opacity-40 ml-1">/10</span></h3>
                  <div className="mt-6 text-xs font-bold text-slate-500 dark:text-slate-400">Current Planhat Rating</div>
              </div>

              {highImpactMetrics.map((metric) => (
                <div key={metric.id} className="soft-card p-10 bg-white/50 dark:bg-slate-900/50 border-white dark:border-slate-800">
                  <p className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[9px] mb-4">{metric.label}</p>
                  <h3 className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tighter">{metric.value}</h3>
                  <div className={`mt-6 flex items-center font-bold text-xl ${metric.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {metric.trend === 'up' ? '↑' : '↓'} {Math.abs(metric.change as number)}%
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="bg-slate-950 p-20 rounded-[3rem] shadow-2xl text-white relative overflow-hidden animate-in fade-in duration-1000">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-primary/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
            <div className="relative z-10 space-y-16">
               <div className="max-w-3xl space-y-6">
                  {isEditMode ? (
                    <>
                      <input value={config.operationalTitle} onChange={(e) => onUpdateConfig({ operationalTitle: e.target.value })} className="text-4xl font-bold bg-white/5 border border-white/10 rounded-xl w-full px-6 py-3 outline-none focus:border-white/30" />
                      <textarea value={config.operationalDescription} onChange={(e) => onUpdateConfig({ operationalDescription: e.target.value })} className="text-slate-400 text-lg bg-white/5 border border-white/10 rounded-xl w-full px-6 py-3 outline-none focus:border-white/30" rows={2} />
                    </>
                  ) : (
                    <>
                      <h3 className="text-4xl font-extrabold tracking-tight">{config.operationalTitle}</h3>
                      <p className="text-slate-400 text-xl font-medium leading-relaxed">{config.operationalDescription}</p>
                    </>
                  )}
               </div>
               
               <div className="grid grid-cols-1 xl:grid-cols-2 gap-16">
                 <div className="relative">
                    <div className="h-[380px] bg-white/[0.02] rounded-3xl p-8 border border-white/[0.05] backdrop-blur-sm">
                        {renderChart()}
                    </div>
                    {isEditMode && (
                      <div className="absolute top-4 right-4 bg-slate-900 p-4 rounded-2xl border border-white/10 shadow-2xl flex flex-col gap-4 scale-90">
                        <div className="flex gap-2">
                          {(['area', 'bar', 'line'] as ChartType[]).map(type => (
                            <button key={type} onClick={() => onUpdateConfig({ chartType: type })} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${config.chartType === type ? 'bg-brand-primary text-white' : 'bg-white/5 text-slate-500'}`}>
                              <div className="text-[10px] font-bold uppercase">{type[0]}</div>
                            </button>
                          ))}
                        </div>
                        <input type="color" value={config.chartColor} onChange={(e) => onUpdateConfig({ chartColor: e.target.value })} className="w-full h-6 rounded bg-transparent border-none cursor-pointer" />
                      </div>
                    )}
                 </div>
                 
                 <div className="grid grid-cols-2 gap-6">
                    {otherMetrics.slice(0, 4).map(m => (
                      <div key={m.id} className="p-8 bg-white/[0.03] rounded-3xl border border-white/[0.05] hover:bg-white/[0.05] transition-all">
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mb-2">{m.label}</p>
                        <p className="text-2xl font-extrabold text-white tracking-tight">{m.value}</p>
                      </div>
                    ))}
                 </div>
               </div>
            </div>
          </div>

          <section className="space-y-12 animate-in fade-in duration-1000">
            <div className="flex items-center gap-6">
              <div className="w-1.5 h-10 bg-brand-primary rounded-full"></div>
              {isEditMode ? (
                <input value={config.strategicTitle} onChange={(e) => onUpdateConfig({ strategicTitle: e.target.value })} className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-6 py-3 focus:border-brand-primary outline-none w-full max-w-lg" />
              ) : (
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{config.strategicTitle}</h2>
              )}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {account.strategicGoals.map((goal, idx) => (
                <div key={idx} className="soft-card p-12 flex flex-col h-full bg-white/50 dark:bg-slate-900/50 group border-white dark:border-slate-800">
                  <div className="w-12 h-12 pro-gradient rounded-xl flex items-center justify-center text-white text-lg font-black mb-8 shadow-lg shadow-brand-primary/10 dark:shadow-none group-hover:scale-110 transition-transform duration-500">{idx + 1}</div>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200 leading-snug">{goal}</p>
                  <div className="mt-auto pt-10 flex items-center gap-2 opacity-40">
                     <div className="w-1.5 h-1.5 rounded-full bg-brand-primary"></div>
                     <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Milestone</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          
          <footer className="text-center pt-32 pb-20 border-t border-slate-100 dark:border-slate-800">
            <p className="text-slate-300 dark:text-slate-600 font-bold uppercase tracking-[0.5em] text-[10px]">SuccessDeck Intelligence Platform</p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Presentation;
