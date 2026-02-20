
import React from 'react';
import { AccountMetric } from '../types';

interface MetricCardProps {
  metric: AccountMetric;
  onToggle?: () => void;
  isVisible?: boolean;
  isCustomizable?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric, onToggle, isVisible = true, isCustomizable = false }) => {
  const isPositive = metric.trend === 'up';
  
  if (!isVisible && !isCustomizable) return null;

  return (
    <div className={`soft-card p-7 h-full flex flex-col group transition-all duration-300 dark:bg-slate-900 border-slate-200 dark:border-slate-800 ${!isVisible ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            {metric.category}
          </span>
          <span className="text-[8px] font-bold text-brand-primary/70 italic">
            via {metric.source}
          </span>
        </div>
        {isCustomizable && (
          <button 
            onClick={onToggle}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all pointer-events-auto ${isVisible ? 'bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 border border-brand-primary/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'}`}
          >
            {isVisible ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>}
          </button>
        )}
      </div>

      <div className="space-y-2 mb-6 flex-1">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-tight">{metric.label}</p>
        <div className="flex items-baseline gap-3">
          <h3 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{metric.value}</h3>
          <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isPositive ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800' : 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800'}`}>
            {isPositive ? '↑' : '↓'} {Math.abs(metric.change)}%
          </div>
        </div>
      </div>
      
      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
         <div className={`h-full bg-brand-primary transition-all duration-1000 ${isVisible ? 'w-2/3' : 'w-0 opacity-0'}`}></div>
      </div>
    </div>
  );
};

export default MetricCard;
