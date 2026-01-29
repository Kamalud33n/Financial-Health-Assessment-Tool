
import React, { useState, useRef, useEffect } from 'react';
import { Industry, Language, ComprehensiveReport } from './types';
import { FinancialChart } from './components/FinancialChart';
import { BenchmarkChart } from './components/BenchmarkChart';
// Import the Gemini-powered analysis service
import { analyzeFinancialData } from './services/geminiService';
import { 
  Activity, 
  AlertCircle, 
  TrendingUp,
  ShieldCheck,
  Loader2,
  Zap,
  Briefcase,
  LayoutDashboard,
  Database,
  Search,
  Settings,
  Upload,
  Languages,
  LogOut,
  User as UserIcon,
  Lock,
  Globe,
  FileCheck,
  XCircle,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  FileText
} from 'lucide-react';

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('sme_token'));
  const [isRegistering, setIsRegistering] = useState(false);
  const [authForm, setAuthForm] = useState({ email: '', password: '', fullName: '' });
  
  const [industry, setIndustry] = useState<Industry>(Industry.Retail);
  const [language, setLanguage] = useState<Language>(Language.English);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [report, setReport] = useState<ComprehensiveReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'products'>('upload');
  
  // Wizard State
  const [wizardStep, setWizardStep] = useState<0 | 1 | 2>(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingMessages = [
    "Reading financial documents...",
    "Extracting ledger entries and GST data...",
    "Running deterministic ratio calculations...",
    "Gemini AI performing deep credit underwriting...",
    "Generating industry benchmarks...",
    "Finalizing investor-ready report..."
  ];

  useEffect(() => {
    if (token) localStorage.setItem('sme_token', token);
    else localStorage.removeItem('sme_token');
  }, [token]);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStage(0);
      interval = setInterval(() => {
        setLoadingStage((prev) => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
      }, 2500);
    } else {
      setLoadingStage(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const validTypes = ['.csv', '.xlsx', '.xls', '.pdf'];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext && validTypes.includes(`.${ext}`)) {
        setSelectedFile(file);
      } else {
        alert("Invalid file type. Please upload CSV, Excel, or PDF.");
      }
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isRegistering) {
        const res = await fetch(`http://localhost:8000/auth/register?email=${authForm.email}&password=${authForm.password}&full_name=${authForm.fullName}`, {
          method: 'POST'
        });
        if (!res.ok) throw new Error("Registration failed");
        alert("Registered! Please login.");
        setIsRegistering(false);
      } else {
        const formData = new URLSearchParams();
        formData.append('username', authForm.email);
        formData.append('password', authForm.password);
        
        const res = await fetch('http://localhost:8000/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData
        });
        if (!res.ok) throw new Error("Invalid credentials");
        const data = await res.json();
        setToken(data.access_token);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Auth Error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !token) return;

    setIsLoading(true);
    try {
      const rawText = await selectedFile.text();
      const result = await analyzeFinancialData(rawText, industry, language);
      setReport(result);
      setActiveTab('dashboard');
      setWizardStep(0); // Reset for next time
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to analyze financial data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden">
          <div className="bg-indigo-600 p-8 text-center">
            <div className="inline-flex p-3 bg-white/10 rounded-2xl mb-4">
              <Activity className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-white">SME Financial Pulse</h1>
            <p className="text-indigo-100 mt-2">Enterprise Grade Financial Health Monitoring</p>
          </div>
          
          <form onSubmit={handleAuth} className="p-8 space-y-6">
            {isRegistering && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
                  <input 
                    required
                    type="text" 
                    placeholder="John Doe"
                    value={authForm.fullName}
                    onChange={e => setAuthForm({...authForm, fullName: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Globe className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
                <input 
                  required
                  type="email" 
                  placeholder="name@company.com"
                  value={authForm.email}
                  onChange={e => setAuthForm({...authForm, email: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-slate-400 w-5 h-5" />
                <input 
                  required
                  type="password" 
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={e => setAuthForm({...authForm, password: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <ShieldCheck size={20} />}
              {isRegistering ? 'Create Business Account' : 'Secure Login'}
            </button>
            
            <p className="text-center text-sm text-slate-500">
              {isRegistering ? 'Already have an account?' : "Don't have an account?"}
              <button 
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="ml-2 text-indigo-600 font-bold hover:underline"
              >
                {isRegistering ? 'Login here' : 'Register business'}
              </button>
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-slate-900 text-slate-300 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Activity className="text-white w-5 h-5" />
          </div>
          <h1 className="text-white font-bold text-lg tracking-tight">SME Pulse</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}>
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button onClick={() => setActiveTab('upload')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'upload' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}>
            <Database size={18} /> Data Source
          </button>
          <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}>
            <Briefcase size={18} /> Fin-Market
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={() => setToken(null)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-400 transition-all"
          >
            <LogOut size={18} /> Logout
          </button>
          <div className="bg-slate-800 rounded-xl p-4 text-xs">
            <p className="text-slate-400 mb-2">Secure Backend</p>
            <div className="flex items-center gap-2 text-emerald-400">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              PostgreSQL Active
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white h-16 border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
           <div className="flex items-center gap-4 text-slate-500">
              <Search size={18} />
              <span className="text-sm font-medium">Search Analysis History...</span>
           </div>
           <div className="flex items-center gap-4">
              <button className="p-2 text-slate-400 hover:text-slate-600"><Settings size={20}/></button>
              <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">JS</div>
           </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'upload' && (
             <div className="max-w-3xl mx-auto space-y-8 py-6">
               <div className="text-center space-y-2">
                 <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Health Analysis Wizard</h2>
                 <p className="text-slate-500">Generate a comprehensive credit & performance report in three simple steps.</p>
               </div>

               {/* Stepper Progress */}
               <div className="flex items-center justify-center gap-4 py-4">
                  {[
                    { label: 'Data Source', icon: Database },
                    { label: 'Business Profile', icon: Briefcase },
                    { label: 'Analysis Review', icon: ShieldCheck }
                  ].map((s, idx) => (
                    <React.Fragment key={idx}>
                      <div className="flex flex-col items-center gap-2">
                        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${wizardStep === idx ? 'bg-indigo-600 text-white scale-110 shadow-lg shadow-indigo-200' : wizardStep > idx ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                          {wizardStep > idx ? <CheckCircle2 size={24} /> : <s.icon size={24} />}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${wizardStep === idx ? 'text-indigo-600' : 'text-slate-400'}`}>{s.label}</span>
                      </div>
                      {idx < 2 && <div className={`h-0.5 w-16 mb-6 rounded-full transition-colors duration-500 ${wizardStep > idx ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
                    </React.Fragment>
                  ))}
               </div>

               {/* Wizard Steps */}
               <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 min-h-[450px] flex flex-col overflow-hidden relative">
                  {isLoading && (
                    <div className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
                      <div className="w-full max-w-sm space-y-8">
                        <div className="relative flex justify-center">
                          <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-25" />
                          <div className="relative bg-indigo-600 p-5 rounded-3xl text-white shadow-xl">
                            <Loader2 className="animate-spin" size={32} />
                          </div>
                        </div>
                        <div className="space-y-4 text-center">
                          <h4 className="text-xl font-bold text-slate-900">Crunching Numbers</h4>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-indigo-600 transition-all duration-500 ease-out" 
                              style={{ width: `${((loadingStage + 1) / loadingMessages.length) * 100}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-center gap-2 text-indigo-600 font-bold">
                            <Clock size={16} />
                            <span className="text-sm animate-pulse">{loadingMessages[loadingStage]}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 p-10">
                    {wizardStep === 0 && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="space-y-2">
                           <h3 className="text-2xl font-bold text-slate-900">Step 1: Choose Data Source</h3>
                           <p className="text-slate-500">Upload your ledger, bank statement, or GST summary.</p>
                        </div>
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          onDragOver={onDragOver}
                          onDragLeave={onDragLeave}
                          onDrop={onDrop}
                          className={`p-12 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer group flex flex-col items-center justify-center text-center gap-6 ${isDragging ? 'border-indigo-600 bg-indigo-50/50 scale-[1.02]' : selectedFile ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50'}`}
                        >
                          <div className={`p-6 rounded-3xl transition-all transform ${isDragging ? 'bg-indigo-600 text-white scale-110 shadow-lg' : selectedFile ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                            {selectedFile ? <FileCheck size={40} /> : <Upload size={40} />}
                          </div>
                          <div>
                            {selectedFile ? (
                              <div className="space-y-2">
                                <h4 className="font-bold text-slate-900 text-xl">{selectedFile.name}</h4>
                                <p className="text-sm text-slate-500 font-medium">{(selectedFile.size / 1024).toFixed(1)} KB • Ready for analysis</p>
                                <button onClick={clearFile} className="mt-4 px-4 py-1.5 bg-rose-50 text-rose-600 rounded-full text-xs font-bold flex items-center gap-1 mx-auto hover:bg-rose-100 transition-colors">
                                  <XCircle size={14} /> Remove File
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <h4 className="font-bold text-slate-800 text-xl">Drag & Drop or Click</h4>
                                <p className="text-sm text-slate-400">Supports CSV, Excel, and PDF files</p>
                              </div>
                            )}
                          </div>
                          <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept=".csv,.xlsx,.xls,.pdf" />
                        </div>
                      </div>
                    )}

                    {wizardStep === 1 && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2">
                           <h3 className="text-2xl font-bold text-slate-900">Step 2: Business Profile</h3>
                           <p className="text-slate-500">Configure industry-specific benchmarking and output language.</p>
                        </div>
                        <div className="grid grid-cols-1 gap-8">
                           <div className="space-y-4">
                              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Briefcase size={16} className="text-indigo-600" /> TARGET INDUSTRY
                              </label>
                              <div className="grid grid-cols-2 gap-4">
                                 {Object.values(Industry).map(ind => (
                                   <button 
                                     key={ind}
                                     onClick={() => setIndustry(ind)}
                                     className={`p-4 rounded-2xl border text-left transition-all ${industry === ind ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'}`}
                                   >
                                     <span className="text-sm font-bold">{ind}</span>
                                   </button>
                                 ))}
                              </div>
                           </div>
                           <div className="space-y-4">
                              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                <Languages size={16} className="text-indigo-600" /> REPORT LANGUAGE
                              </label>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                 {[
                                   { val: Language.English, label: 'English' },
                                   { val: Language.Hindi, label: 'हिन्दी' },
                                   { val: Language.Tamil, label: 'தமிழ்' },
                                   { val: Language.Marathi, label: 'मराठी' }
                                 ].map(lang => (
                                   <button 
                                     key={lang.val}
                                     onClick={() => setLanguage(lang.val)}
                                     className={`p-3 rounded-2xl border transition-all ${language === lang.val ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-300'}`}
                                   >
                                     <span className="text-xs font-bold">{lang.label}</span>
                                   </button>
                                 ))}
                              </div>
                           </div>
                        </div>
                      </div>
                    )}

                    {wizardStep === 2 && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2 text-center">
                           <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                             <CheckCircle2 size={32} />
                           </div>
                           <h3 className="text-2xl font-bold text-slate-900">Analysis Summary</h3>
                           <p className="text-slate-500">Everything looks good. Ready to generate your deep analysis report.</p>
                        </div>
                        
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 space-y-4">
                           <div className="flex items-center justify-between py-2 border-b border-slate-200/50">
                              <span className="text-slate-500 font-medium flex items-center gap-2"><FileText size={14} /> Selected File</span>
                              <span className="text-slate-900 font-bold">{selectedFile?.name}</span>
                           </div>
                           <div className="flex items-center justify-between py-2 border-b border-slate-200/50">
                              <span className="text-slate-500 font-medium flex items-center gap-2"><Briefcase size={14} /> Sector</span>
                              <span className="text-slate-900 font-bold">{industry}</span>
                           </div>
                           <div className="flex items-center justify-between py-2">
                              <span className="text-slate-500 font-medium flex items-center gap-2"><Languages size={14} /> Report Language</span>
                              <span className="text-slate-900 font-bold uppercase tracking-widest">{language}</span>
                           </div>
                        </div>

                        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex gap-4 items-start">
                           <AlertCircle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
                           <p className="text-xs text-amber-700 leading-relaxed font-medium">
                             AI analysis utilizes high-performance Gemini 3 Pro models. 
                             This takes roughly 15-20 seconds to provide deep credit underwriting and risk assessment.
                           </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Navigation Footer */}
                  <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <button 
                      onClick={() => setWizardStep((prev) => (prev > 0 ? prev - 1 : 0) as 0|1|2)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${wizardStep === 0 ? 'opacity-0 pointer-events-none' : 'text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}
                    >
                      <ChevronLeft size={20} /> Back
                    </button>
                    
                    {wizardStep < 2 ? (
                      <button 
                        onClick={() => setWizardStep((prev) => (prev < 2 ? prev + 1 : 2) as 0|1|2)}
                        disabled={wizardStep === 0 && !selectedFile}
                        className={`flex items-center gap-2 px-10 py-3 rounded-xl font-bold shadow-xl transition-all ${wizardStep === 0 && !selectedFile ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5'}`}
                      >
                        Continue <ChevronRight size={20} />
                      </button>
                    ) : (
                      <button 
                        onClick={handleAnalyze}
                        className="flex items-center gap-2 px-10 py-3 rounded-xl font-bold shadow-xl bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5 shadow-indigo-100 transition-all"
                      >
                        <Zap size={20} /> Confirm & Start Analysis
                      </button>
                    )}
                  </div>
               </div>
             </div>
          )}

          {report && activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
               <div className="flex flex-col md:flex-row gap-6">
                 <div className="flex-1 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-lg transition-shadow">
                   <div>
                     <h3 className="text-4xl font-black text-slate-900">{report.overallHealthScore}<span className="text-lg text-slate-400 font-medium ml-1">/100</span></h3>
                     <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">SME Credit Score</p>
                   </div>
                   <div className="text-right">
                     <div className="flex items-center gap-2 text-emerald-500 font-bold mb-1"><TrendingUp size={16}/> Strong Growth</div>
                     <p className="text-slate-400 text-xs font-bold uppercase tracking-tighter">Verified Snapshot</p>
                   </div>
                 </div>
                 <div className="flex-[2] bg-indigo-600 p-8 rounded-3xl text-white flex items-center gap-6 relative overflow-hidden shadow-2xl shadow-indigo-200">
                    <ShieldCheck className="w-24 h-24 opacity-10 absolute -right-4 -top-4 rotate-12" />
                    <div className="flex-1">
                      <h4 className="font-bold text-indigo-100 text-sm uppercase tracking-wider mb-2">Executive Summary</h4>
                      <p className="text-sm font-medium leading-relaxed opacity-95">{report.summary}</p>
                    </div>
                 </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {report.metrics.map((m, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 hover:shadow-lg transition-all duration-300 group">
                      <p className="text-xs font-black text-slate-400 uppercase mb-4 tracking-tighter group-hover:text-indigo-500 transition-colors">{m.label}</p>
                      <div className="flex items-end justify-between">
                        <h4 className="text-2xl font-bold text-slate-800">{m.value.toLocaleString()} {m.unit}</h4>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${m.status === 'healthy' ? 'bg-emerald-50 text-emerald-600' : m.status === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
               </div>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <FinancialChart data={report.cashFlow} />
                 <BenchmarkChart data={report.benchmarkComparison} />
               </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
