
import React, { useState, useEffect, useRef } from 'react';
import { AppState, AppView, UserProfile, PresentationConfig } from './types';
import { generateFollowUpEmail } from './services/geminiService';
import { AccountData } from './types';
import Dashboard from './components/Dashboard';
import Presentation from './components/Presentation';

const DEFAULT_CONFIG: PresentationConfig = {
  sessionSummary: `Session Summary • ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
  mainTitle: 'Driving Growth Through Partnership.',
  subtitle: 'Quantifying value, operational efficiency, and team engagement.',
  chartType: 'area',
  chartColor: '#6366f1',
  operationalTitle: 'Strategic Efficiency',
  operationalDescription: 'Deep correlation between automated reporting and increased high-value sales activities.',
  strategicTitle: 'Success Roadmap'
};

const hexToRgb = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState & { isDarkMode: boolean }>({
    searchQuery: '',
    currentAccount: null,
    loading: false,
    dateRange: { start: '2023-10-01', end: '2024-03-31' },
    visibleMetricIds: new Set(),
    view: AppView.LOGIN,
    brandColor: '#6366f1',
    isLoggedIn: false,
    isDarkMode: false,
    user: {
      name: 'Alex Johnson',
      email: 'alex.j@successdeck.io',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'
    },
    presentationConfig: { ...DEFAULT_CONFIG }
  });

  const [emailSummary, setEmailSummary] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.style.setProperty('--brand-primary', state.brandColor);
    document.documentElement.style.setProperty('--brand-primary-rgb', hexToRgb(state.brandColor));
    
    setState(prev => ({
      ...prev,
      presentationConfig: {
        ...prev.presentationConfig,
        chartColor: prev.brandColor
      }
    }));
  }, [state.brandColor]);

  useEffect(() => {
    if (state.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  const toggleDarkMode = () => {
    setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  };

  const handleInitialEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.searchQuery.trim()) return;

    setState(prev => ({ ...prev, loading: true }));
    try {
      const res = await fetch('https://n8n.wellnessliving.cc/webhook/17cd4700-852d-479f-91bc-c0bbaeb79258', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: state.searchQuery.trim() }),
      });
      if (!res.ok) throw new Error(`Webhook returned ${res.status}`);
      const data: AccountData = await res.json();
      setState(prev => ({
        ...prev,
        currentAccount: data,
        loading: false,
        isLoggedIn: true,
        view: AppView.DASHBOARD,
        visibleMetricIds: new Set(data.metrics.map(m => m.id))
      }));
    } catch (error) {
      console.error("Error fetching account:", error);
      setState(prev => ({ ...prev, loading: false }));
      alert("Could not load account analytics. Please verify the ID.");
    }
  };

  const handleSecondarySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.searchQuery.trim()) return;
    setState(prev => ({ ...prev, loading: true }));
    try {
      const data = await fetchAccountData(state.searchQuery);
      setState(prev => ({ 
        ...prev, 
        currentAccount: data, 
        loading: false,
        visibleMetricIds: new Set(data.metrics.map(m => m.id))
      }));
    } catch (error) {
      console.error("Error fetching account:", error);
      setState(prev => ({ ...prev, loading: false }));
      alert("Account ID not found.");
    }
  };

  const toggleMetric = (id: string) => {
    setState(prev => {
      const next = new Set(prev.visibleMetricIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, visibleMetricIds: next };
    });
  };

  const updateGoals = (newGoals: string[]) => {
    setState(prev => {
      if (!prev.currentAccount) return prev;
      return { ...prev, currentAccount: { ...prev.currentAccount, strategicGoals: newGoals } };
    });
  };

  const updatePresentationConfig = (config: Partial<PresentationConfig>) => {
    setState(prev => ({ ...prev, presentationConfig: { ...prev.presentationConfig, ...config } }));
  };

  const restoreDefaultConfig = () => {
    setState(prev => ({ ...prev, presentationConfig: { ...DEFAULT_CONFIG, chartColor: prev.brandColor } }));
  };

  const handleGenerateSummary = async () => {
    if (!state.currentAccount) return;
    setShowEmailModal(true);
    setEmailSummary("Analyzing performance data...");
    const email = await generateFollowUpEmail(state.currentAccount);
    setEmailSummary(email);
  };

  const updateDate = (field: 'start' | 'end', val: string) => {
    setState(prev => {
      let { start, end } = prev.dateRange;
      if (field === 'start') {
        start = val;
        if (new Date(start) > new Date(end)) end = start;
      } else {
        end = val;
        if (new Date(end) < new Date(start)) return prev;
      }
      return { ...prev, dateRange: { start, end } };
    });
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setState(prev => ({ ...prev, user: { ...prev.user, ...updates } }));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => handleUpdateProfile({ avatarUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen dark:bg-[#020617] transition-colors relative">
      <div className="fixed top-6 right-6 z-[100] no-print group">
        <div className="relative flex items-center justify-center">
          <div 
            className="w-10 h-10 rounded-full border-4 border-white dark:border-slate-800 shadow-xl cursor-pointer transition-all hover:scale-110 active:scale-95 flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: state.brandColor }}
          >
            <input 
              type="color" 
              value={state.brandColor} 
              onChange={(e) => setState(p => ({ ...p, brandColor: e.target.value }))}
              className="absolute inset-0 opacity-0 cursor-pointer w-[200%] h-[200%]"
            />
          </div>
          <div className="absolute right-14 bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
            Theme Accent
          </div>
        </div>
      </div>

      {!state.isLoggedIn && !state.loading ? (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#fafbff] dark:bg-[#020617] transition-colors">
          <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="soft-card p-12 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col items-center mb-10">
                <div className="w-14 h-14 pro-gradient rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg mb-6">S</div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">SuccessDeck</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">CSM Intelligence Terminal</p>
              </div>
              <form onSubmit={handleInitialEntry} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">Account Search</label>
                  <input 
                    autoFocus
                    type="text" 
                    required 
                    placeholder="Enter Business ID (e.g. 12345)" 
                    value={state.searchQuery}
                    onChange={(e) => setState(p => ({ ...p, searchQuery: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-4 px-6 text-base font-bold dark:text-white outline-none focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary transition-all text-center" 
                  />
                </div>
                <button type="submit" className="w-full py-4 bg-brand-primary text-white rounded-xl font-bold text-sm shadow-xl hover:opacity-95 active:scale-[0.98] transition-all">
                  Open Account
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <>
          {state.view === AppView.DASHBOARD && !state.loading && (
            <header className="glass border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 no-print px-6 transition-all">
              <div className="max-w-7xl mx-auto h-20 flex items-center justify-between gap-8">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setState(p => ({ ...p, view: AppView.DASHBOARD }))}>
                  <div className="w-10 h-10 pro-gradient rounded-xl flex items-center justify-center text-white font-black text-lg shadow-md">S</div>
                  <span className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">SuccessDeck</span>
                </div>

                <form onSubmit={handleSecondarySearch} className="flex-1 max-w-xl relative group">
                  <input type="text" placeholder="Search another Account ID..." className="w-full bg-slate-100/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-primary/5 rounded-2xl py-2.5 pl-11 pr-4 text-sm font-medium transition-all outline-none dark:text-white" value={state.searchQuery} onChange={(e) => setState(p => ({ ...p, searchQuery: e.target.value }))} />
                  <svg className="absolute left-4 top-2.5 h-5 w-5 text-slate-400 group-focus-within:text-brand-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </form>

                <div className="flex items-center gap-5 pr-14">
                  <button onClick={toggleDarkMode} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700">
                    {state.isDarkMode ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                    )}
                  </button>
                  <div className="hidden lg:flex flex-col items-end">
                     <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Customer Success Manager</span>
                     <span className="text-sm font-bold text-slate-800 dark:text-white leading-none mt-0.5">{state.user.name}</span>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden cursor-pointer hover:ring-2 hover:ring-brand-primary/20 transition-all" onClick={() => setShowProfileModal(true)}>
                     <img src={state.user.avatarUrl} className="w-full h-full object-cover" alt="profile" />
                  </div>
                </div>
              </div>
            </header>
          )}

          <main className="max-w-7xl mx-auto">
            {state.loading ? (
              <div className="flex flex-col items-center justify-center h-[80vh] gap-6">
                 <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-brand-primary rounded-full animate-spin"></div>
                 <p className="text-slate-500 dark:text-slate-400 font-bold text-sm tracking-widest uppercase animate-pulse">Loading...</p>
              </div>
            ) : state.currentAccount ? (
              <>
                {state.view === AppView.DASHBOARD && (
                  <div className="animate-in fade-in duration-500 py-10 px-6">
                     <Dashboard 
                        account={state.currentAccount}
                        dateRange={state.dateRange}
                        updateDate={updateDate}
                        visibleMetricIds={state.visibleMetricIds}
                        toggleMetric={toggleMetric}
                        onPresentEdit={() => setState(p => ({ ...p, view: AppView.PRESENTATION_EDIT }))}
                        onPresentView={() => setState(p => ({ ...p, view: AppView.PRESENTATION_VIEW }))}
                        onGenerateSummary={handleGenerateSummary}
                        onUpdateGoals={updateGoals}
                     />
                  </div>
                )}
                {(state.view === AppView.PRESENTATION_EDIT || state.view === AppView.PRESENTATION_VIEW) && (
                  <Presentation 
                    account={state.currentAccount}
                    visibleMetricIds={state.visibleMetricIds}
                    config={state.presentationConfig}
                    onUpdateConfig={updatePresentationConfig}
                    onRestoreDefault={restoreDefaultConfig}
                    isEditMode={state.view === AppView.PRESENTATION_EDIT}
                    onExit={() => setState(p => ({ ...p, view: AppView.DASHBOARD }))}
                  />
                )}
              </>
            ) : null}
          </main>
        </>
      )}
      
      {showProfileModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/10 dark:bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-800">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold dark:text-white">CSM Profile</h3>
              <button onClick={() => setShowProfileModal(false)} className="w-8 h-8 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full flex items-center justify-center text-slate-400"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex flex-col items-center">
                <div className="relative group mb-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-50 dark:border-slate-800 shadow-md"><img src={state.user.avatarUrl} className="w-full h-full object-cover" alt="avatar" /></div>
                  <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg></button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 ml-1">Manager Name</label>
                  <input type="text" value={state.user.name} onChange={(e) => handleUpdateProfile({ name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-sm font-bold outline-none dark:text-white transition-all" />
                </div>
              </div>
              <button onClick={() => setShowProfileModal(false)} className="w-full py-4 bg-brand-primary text-white rounded-xl font-bold text-sm shadow-xl hover:opacity-90 transition-all">Update Profile</button>
            </div>
          </div>
        </div>
      )}

      {showEmailModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/10 dark:bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100 dark:border-slate-800">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                 <h3 className="text-xl font-bold dark:text-white">Strategic Summary</h3>
                 <button onClick={() => setShowEmailModal(false)} className="w-10 h-10 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 transition-all"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 custom-scroll max-h-[60vh]">
                 <div className="bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl p-8 whitespace-pre-wrap font-medium text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-100 dark:border-slate-800 text-base shadow-inner">{emailSummary || "Processing..."}</div>
              </div>
              <div className="p-8 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-white dark:bg-slate-900">
                 <button onClick={() => { if (emailSummary) { navigator.clipboard.writeText(emailSummary); alert("Copied to clipboard."); } }} className="w-full sm:w-auto px-8 py-3 bg-brand-primary text-white rounded-xl font-bold transition-all flex items-center justify-center gap-3 active:scale-95"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>Copy to Clipboard</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
