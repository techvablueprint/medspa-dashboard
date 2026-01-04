
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';
import { 
  TrendingUp, Users, Calendar, PhoneMissed, DollarSign, Activity, 
  LayoutDashboard, Sparkles, AlertCircle, Cpu, Zap, Target,
  Eye, Globe, PhoneCall, Globe2, Signal, ClipboardList, 
  CheckCircle2, X, User, ChevronLeft, CalendarDays, Mail, Send, 
  Loader2, Phone, MousePointer2, BarChart3, Star, Percent, 
  Briefcase, Bell, Settings, Layers, FileText, Heart, ShieldCheck,
  CreditCard, Clock, ChevronRight, Award, Search, Filter, Download, 
  RefreshCw, Menu
} from 'lucide-react';
import { generateMockData } from './mockData';
import { BookingData, AIAnalysisReport, BookingChannel, TreatmentCategory } from './types';
import { analyzeMedSpaData } from './geminiService';

const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'];

type ViewType = 
  | 'executive' | 'revenue' | 'ai-insights' | 'appointments' 
  | 'calls' | 'online' | 'clients' | 'vip' | 'retention' 
  | 'providers' | 'staff' | 'marketing' | 'reviews' 
  | 'alerts' | 'integrations' | 'reports';

const App: React.FC = () => {
  const [data, setData] = useState<BookingData[]>([]);
  const [report, setReport] = useState<AIAnalysisReport | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ViewType>('executive');
  const [selectedClient, setSelectedClient] = useState<BookingData | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  
  useEffect(() => {
    setData(generateMockData(600));
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  const injectSignal = useCallback((type: 'Online' | 'Call') => {
    const now = new Date();
    const channel: BookingChannel = type === 'Online' ? 'Website' : 'Call';
    const categories: TreatmentCategory[] = ['Injectables', 'Laser', 'Facial', 'Body', 'Skin'];
    const names = ['Sophia R.', 'Olivia C.', 'Liam M.', 'Ava S.', 'Noah K.', 'Emma L.', 'Ethan G.'];
    const treatments = ['Botox 20 Units', 'Lip Filler 1ml', 'HydraFacial Deluxe', 'CoolSculpting', 'Microneedling'];
    
    const category = categories[Math.floor(Math.random() * categories.length)];
    const treatment = treatments[Math.floor(Math.random() * treatments.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    
    let revenue = 0;
    if (category === 'Injectables') revenue = 600;
    else if (category === 'Laser') revenue = 450;
    else if (category === 'Body') revenue = 1500;
    else revenue = 200;

    const newEntry: BookingData = {
      Date: now.toISOString().split('T')[0],
      Client_Name: name,
      Booking_Channel: channel,
      Call_Status: type === 'Call' ? 'Answered' : 'N/A',
      Appointment_Status: 'Booked',
      Treatment_Type: treatment,
      Treatment_Category: category,
      Provider_Name: 'System Simulator',
      Client_Type: Math.random() > 0.5 ? 'VIP' : 'New',
      Revenue: revenue,
      Booking_Time: `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
      Appointment_Time: '12:00',
      Package_Name: Math.random() > 0.8 ? 'Premium Glow' : '',
      Membership_Status: Math.random() > 0.7 ? 'Yes' : 'No'
    };
    setData(prev => [newEntry, ...prev]);
  }, []);

  const stats = useMemo(() => {
    const totalRev = data.reduce((sum, d) => sum + d.Revenue, 0);
    const completed = data.filter(d => d.Appointment_Status === 'Completed');
    const noShows = data.filter(d => d.Appointment_Status === 'No-show').length;
    const missedCalls = data.filter(d => d.Call_Status === 'Missed').length;
    return {
      totalRev,
      avgTicket: totalRev / (completed.length || 1),
      retention: (data.filter(d => d.Client_Type !== 'New').length / data.length) * 100,
      noShowRate: (noShows / data.length) * 100,
      missedCallCount: missedCalls,
      bookingsCount: data.length,
      vipCount: data.filter(d => d.Client_Type === 'VIP').length,
      membersCount: data.filter(d => d.Membership_Status === 'Yes').length
    };
  }, [data]);

  const revenueTrend = useMemo(() => {
    const groups: Record<string, number> = {};
    const sortedData = [...data].sort((a, b) => new Date(a.Date).getTime() - new Date(b.Date).getTime());
    const last30Days = sortedData.slice(-100); 
    last30Days.forEach(d => {
      groups[d.Date] = (groups[d.Date] || 0) + d.Revenue;
    });
    return Object.entries(groups).map(([date, value]) => ({ date, value }));
  }, [data]);

  const channelPerformance = useMemo(() => {
    const channels: Record<string, number> = {};
    data.forEach(d => {
      channels[d.Booking_Channel] = (channels[d.Booking_Channel] || 0) + d.Revenue;
    });
    return Object.entries(channels).map(([name, v]) => ({ name, v }));
  }, [data]);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await analyzeMedSpaData(data);
      setReport(result);
      setActiveTab('ai-insights');
      closeSidebar();
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const SidebarButton = ({ view, icon, label, badge }: { view: ViewType, icon: React.ReactNode, label: string, badge?: string }) => (
    <button 
      onClick={() => {
        setActiveTab(view);
        closeSidebar();
      }} 
      className={`w-full flex items-center justify-between px-5 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${activeTab === view ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.5)]' : 'hover:bg-purple-500/10 text-slate-400 hover:text-purple-300 hover:translate-x-1'}`}
    >
      <div className="flex items-center gap-3 relative z-10">
        <div className={`${activeTab === view ? 'text-white' : 'text-slate-500 group-hover:text-purple-400'}`}>{icon}</div>
        <span className="text-[13px] font-medium whitespace-nowrap">{label}</span>
      </div>
      {badge && <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/40 relative z-10">{badge}</span>}
      {activeTab === view && <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent pointer-events-none"></div>}
    </button>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'executive':
        return (
          <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <section className="bg-slate-900/60 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 hover:border-purple-500/30 transition-all duration-500 group shadow-lg">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl md:text-2xl font-serif text-white group-hover:text-purple-300 transition-colors">Signal Injection Hub</h3>
                  <p className="text-slate-400 text-[11px] md:text-sm font-mono mt-1 uppercase">Live Data Streaming Status: <span className="text-emerald-400">Stable</span></p>
                </div>
                <div className="flex gap-2 md:gap-4 w-full md:w-auto">
                  <button onClick={() => injectSignal('Online')} className="flex-1 md:flex-none bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 px-4 md:px-6 py-3 rounded-xl font-mono text-[10px] md:text-xs uppercase hover:bg-emerald-600 hover:text-white hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all">Inject Online</button>
                  <button onClick={() => injectSignal('Call')} className="flex-1 md:flex-none bg-purple-600/20 border border-purple-500/40 text-purple-400 px-4 md:px-6 py-3 rounded-xl font-mono text-[10px] md:text-xs uppercase hover:bg-purple-600 hover:text-white hover:shadow-[0_0_15px_rgba(139,92,246,0.4)] transition-all">Trigger Call</button>
                </div>
              </div>
            </section>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <StatCard label="Net Operations" value={`$${stats.totalRev.toLocaleString()}`} trend="+12%" icon={<DollarSign className="w-4 h-4" />} color="purple" />
              <StatCard label="Patient Yield" value={`$${Math.round(stats.avgTicket)}`} trend="+4%" icon={<TrendingUp className="w-4 h-4" />} color="blue" />
              <StatCard label="Attrition Risk" value={`${stats.noShowRate.toFixed(1)}%`} trend="-1%" icon={<AlertCircle className="w-4 h-4" />} color="pink" />
              <StatCard label="Comm Leaks" value={stats.missedCallCount.toString()} trend="+2" icon={<PhoneMissed className="w-4 h-4" />} color="orange" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
              <div className="lg:col-span-2 glass-card p-6 md:p-8 rounded-3xl border border-white/5 hover:border-purple-500/20 transition-all duration-500 min-h-[300px] md:min-h-[400px]">
                <h4 className="text-lg font-serif text-white mb-6 md:mb-8">Revenue Trajectory Map</h4>
                <div className="h-[200px] md:h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueTrend}>
                      <defs>
                        <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #8b5cf6', borderRadius: '12px' }} />
                      <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorTrend)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5 hover:border-purple-500/20 transition-all duration-500 overflow-hidden">
                <h4 className="text-lg font-serif text-white mb-6">Live Vectors</h4>
                <div className="space-y-3 md:space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                  {data.slice(-8).reverse().map((d, i) => (
                    <div key={i} className="flex items-center justify-between p-3 md:p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-purple-500/40 hover:bg-purple-500/5 transition-all cursor-pointer group/item">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-xs md:text-sm border border-white/10 group-hover/item:border-purple-500/50">
                          {d.Client_Name[0]}
                        </div>
                        <div>
                          <p className="text-[11px] md:text-xs font-bold text-white truncate max-w-[100px] md:max-w-none">{d.Client_Name}</p>
                          <p className="text-[8px] md:text-[9px] font-mono text-slate-500 uppercase truncate max-w-[100px] md:max-w-none">{d.Treatment_Type}</p>
                        </div>
                      </div>
                      <span className="text-[11px] md:text-xs font-mono font-bold text-purple-400 shrink-0 ml-2">${d.Revenue}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'revenue':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
            <h3 className="text-2xl md:text-3xl font-serif text-white">Revenue Intelligence</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              <StatCard label="Lifetime Value" value={`$${(stats.totalRev * 3.5).toLocaleString()}`} trend="+18%" icon={<DollarSign className="w-4 h-4" />} color="emerald" />
              <StatCard label="Recurring Rev" value={`$${(stats.membersCount * 150).toLocaleString()}`} trend="+22%" icon={<RefreshCw className="w-4 h-4" />} color="blue" />
              <StatCard label="Projected Monthly" value={`$${(stats.totalRev * 1.2).toLocaleString()}`} trend="+5%" icon={<TrendingUp className="w-4 h-4" />} color="purple" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
               <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5 hover:border-purple-500/30 transition-all">
                  <h4 className="text-lg font-serif text-white mb-6">Channel Yield Distribution</h4>
                  <div className="h-[250px] md:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={channelPerformance}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #8b5cf6' }} />
                        <Bar dataKey="v" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
               </div>
               <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5 hover:border-pink-500/30 transition-all">
                  <h4 className="text-lg font-serif text-white mb-6">Revenue Leakage Points</h4>
                  <div className="space-y-4 md:space-y-6">
                     <LeakageItem label="Late Cancellations" amount={`${(stats.noShowRate * 1200).toFixed(0)}`} color="pink" />
                     <LeakageItem label="Unanswered Leads" amount={`${(stats.missedCallCount * 250).toFixed(0)}`} color="orange" />
                     <LeakageItem label="Membership Churn" amount="3,200" color="purple" />
                  </div>
               </div>
            </div>
          </div>
        );

      case 'ai-insights':
        return (
          <div className="space-y-6 md:space-y-8 animate-in zoom-in-95 duration-500">
            {loading ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin"></div>
                <h4 className="text-lg md:text-xl font-mono text-white animate-pulse">Running Neural Optimization...</h4>
              </div>
            ) : report ? (
              <div className="space-y-6 md:space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                  <div className="glass-card p-6 md:p-8 rounded-3xl border-purple-500/30 border bg-purple-500/5">
                    <h4 className="text-lg md:text-xl text-purple-400 font-serif mb-4 md:mb-6 flex items-center gap-2"><Sparkles className="w-5 h-5"/> Neural Directives</h4>
                    <ul className="space-y-3 md:space-y-4">
                      {report.executiveSummary.map((s, i) => (
                        <li key={i} className="flex gap-4 text-slate-300 text-[13px] md:text-sm leading-relaxed border-b border-white/5 pb-2 hover:translate-x-1 transition-transform cursor-default">{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5">
                    <h4 className="text-lg md:text-xl text-emerald-400 font-serif mb-4 md:mb-6">Operational Playbook</h4>
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl mb-4">
                       <p className="text-[10px] font-mono text-emerald-500 uppercase mb-2">Flash Initiative (7 Days)</p>
                       <p className="text-slate-200 text-sm">{report.recommendations.shortTerm}</p>
                    </div>
                    <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                       <p className="text-[10px] font-mono text-blue-500 uppercase mb-2">Expansion Protocol (30 Days)</p>
                       <p className="text-slate-200 text-sm">{report.recommendations.midTerm}</p>
                    </div>
                  </div>
                </div>
                <div className="p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] bg-slate-900 border border-purple-500/20 shadow-2xl relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-8 text-purple-500/10 group-hover:scale-150 transition-transform hidden md:block"><Cpu className="w-48 h-48"/></div>
                   <h4 className="text-xl md:text-2xl font-serif text-white mb-6">Final Ownership Brief</h4>
                   <p className="text-slate-300 text-lg md:text-xl italic font-serif leading-relaxed relative z-10">"{report.finalMessage}"</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 md:py-20 flex flex-col items-center px-4">
                 <div className="w-16 h-16 md:w-20 md:h-20 bg-purple-600/10 border border-purple-500/30 rounded-full flex items-center justify-center mb-6 md:mb-8"><Cpu className="w-8 h-8 md:w-10 md:h-10 text-purple-400 animate-pulse"/></div>
                 <h3 className="text-2xl md:text-3xl font-serif text-white mb-4 md:mb-6">Neural Analysis Ready</h3>
                 <p className="text-slate-400 max-w-lg mx-auto mb-8 md:mb-10 text-sm md:text-base">Process live booking vectors through the Neural Engine to identify revenue leaks and expansion opportunities.</p>
                 <button onClick={handleAnalyze} className="w-full md:w-auto bg-purple-600 px-10 py-4 rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]">SYNCHRONIZE AI DATA</button>
              </div>
            )}
          </div>
        );

      case 'appointments':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                   <h3 className="text-2xl md:text-3xl font-serif text-white">Appointments Hub</h3>
                   <p className="text-slate-400 mt-1 md:mt-2 text-sm">Global oversight of the clinical treatment pipeline.</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                   <button className="flex-1 md:flex-none bg-white/5 border border-white/10 px-4 py-3 md:py-2 rounded-xl hover:bg-white/10 transition-all flex justify-center"><Filter className="w-4 h-4"/></button>
                   <button className="flex-[3] md:flex-none bg-purple-600 px-6 py-3 md:py-2 rounded-xl text-[11px] md:text-xs font-bold uppercase tracking-widest">+ NEW BOOKING</button>
                </div>
             </header>
             <div className="glass-card rounded-[1.5rem] md:rounded-[2rem] overflow-x-auto border border-white/5 shadow-xl custom-scrollbar">
                <table className="w-full text-left text-[11px] md:text-sm border-collapse min-w-[600px]">
                   <thead className="bg-slate-900/50">
                      <tr>
                         <th className="px-6 md:px-8 py-4 md:py-5 font-mono uppercase text-[9px] md:text-[10px] text-slate-500">Time</th>
                         <th className="px-6 md:px-8 py-4 md:py-5 font-mono uppercase text-[9px] md:text-[10px] text-slate-500">Client Profile</th>
                         <th className="px-6 md:px-8 py-4 md:py-5 font-mono uppercase text-[9px] md:text-[10px] text-slate-500">Service Protocol</th>
                         <th className="px-6 md:px-8 py-4 md:py-5 font-mono uppercase text-[9px] md:text-[10px] text-slate-500">Assigned Provider</th>
                         <th className="px-6 md:px-8 py-4 md:py-5 font-mono uppercase text-[9px] md:text-[10px] text-slate-500">Unit Status</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                      {data.filter(d => d.Appointment_Status === 'Booked').slice(0, 12).map((d, i) => (
                         <tr key={i} className="hover:bg-purple-500/10 cursor-pointer transition-colors group" onClick={() => setSelectedClient(d)}>
                            <td className="px-6 md:px-8 py-4 md:py-5 font-mono text-purple-400 font-bold">{d.Appointment_Time}</td>
                            <td className="px-6 md:px-8 py-4 md:py-5 text-white font-medium group-hover:text-purple-200">{d.Client_Name}</td>
                            <td className="px-6 md:px-8 py-4 md:py-5 text-slate-400 font-mono text-[10px] md:text-[11px] uppercase tracking-tighter">{d.Treatment_Type}</td>
                            <td className="px-6 md:px-8 py-4 md:py-5 text-slate-400">{d.Provider_Name}</td>
                            <td className="px-6 md:px-8 py-4 md:py-5"><span className="px-2 md:px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[8px] md:text-[9px] font-bold uppercase tracking-widest">Confirmed</span></td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        );

      case 'calls':
        return (
          <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-4 duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Call Intelligence Matrix</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <StatCard label="Total Inbound" value="482" icon={<Phone className="w-4 h-4" />} color="blue" />
                <StatCard label="Resolution Rate" value="94.2%" icon={<CheckCircle2 className="w-4 h-4" />} color="emerald" />
                <StatCard label="Missed Opportunities" value={stats.missedCallCount.toString()} icon={<AlertCircle className="w-4 h-4" />} color="orange" />
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5 hover:border-blue-500/30 transition-all">
                   <h4 className="text-lg font-serif text-white mb-6">Hourly Call Volume</h4>
                   <div className="h-[200px] md:h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={[{h: '8AM', v: 12}, {h: '10AM', v: 45}, {h: '12PM', v: 38}, {h: '2PM', v: 62}, {h: '4PM', v: 84}, {h: '6PM', v: 30}]}>
                            <Area type="step" dataKey="v" stroke="#3b82f6" fill="rgba(59, 130, 246, 0.1)" />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>
                <div className="glass-card p-6 md:p-8 rounded-3xl border border-white/5">
                   <h4 className="text-lg font-serif text-white mb-6">Recent Failures</h4>
                   <div className="space-y-3">
                      {['555-0192', '555-0842', '555-0911'].map((c, i) => (
                        <div key={i} className="flex justify-between items-center p-3 md:p-4 bg-orange-500/5 border border-orange-500/20 rounded-2xl hover:border-orange-500/50 transition-all">
                           <span className="text-xs font-mono text-white truncate max-w-[150px]">{c}</span>
                           <button className="text-[9px] md:text-[10px] font-bold text-orange-400 uppercase tracking-widest border border-orange-400/30 px-3 py-1 rounded-lg hover:bg-orange-500 hover:text-white transition-all">Callback</button>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        );

      case 'online':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Online Conversion Engine</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <StatCard label="Web Traffic" value="8.4k" icon={<Globe className="w-4 h-4" />} color="blue" />
                <StatCard label="Insta Direct" value="142" icon={<Heart className="w-4 h-4" />} color="pink" />
                <StatCard label="Conversion" value="3.8%" icon={<Target className="w-4 h-4" />} color="purple" />
                <StatCard label="Mobile Units" value="82%" icon={<MousePointer2 className="w-4 h-4" />} color="emerald" />
             </div>
             <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 hover:border-purple-500/30 transition-all">
                <h4 className="text-lg md:text-xl font-serif text-white mb-6 md:mb-10">Digital Funnel Integrity</h4>
                <div className="space-y-8 md:space-y-12 max-w-2xl mx-auto">
                   <FunnelStep label="Impression Vectors" count="8,420" percent={100} color="#3b82f6" />
                   <FunnelStep label="Service Selection" count="2,140" percent={25} color="#8b5cf6" />
                   <FunnelStep label="Checkout Initiation" count="480" percent={5} color="#ec4899" />
                   <FunnelStep label="Confirmed Bookings" count="156" percent={1.8} color="#10b981" />
                </div>
             </div>
          </div>
        );

      case 'clients':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h3 className="text-2xl md:text-3xl font-serif text-white">Clients Database</h3>
                <div className="w-full md:w-auto flex gap-4">
                   <div className="relative group w-full">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
                      <input className="bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-[13px] focus:border-purple-500 outline-none w-full md:w-80 transition-all" placeholder="Search operational profile..." />
                   </div>
                </div>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {data.slice(0, 15).map((d, i) => (
                   <ClientProfileCard key={i} client={d} onClick={() => setSelectedClient(d)} />
                ))}
             </div>
          </div>
        );

      case 'vip':
        return (
          <div className="space-y-6 md:space-y-8 animate-in zoom-in-95 duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">VIP & Membership</h3>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] bg-gradient-to-br from-slate-900 to-purple-900/30 border border-purple-500/40 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-10 text-purple-400/10 group-hover:scale-125 transition-transform hidden md:block"><Award className="w-32 h-32" /></div>
                   <h4 className="text-lg md:text-2xl font-serif text-white mb-2">Recurring MRR</h4>
                   <p className="text-slate-400 mb-6 md:mb-8 uppercase text-[10px] md:text-[11px] font-mono tracking-widest">Active Members: {stats.membersCount}</p>
                   <div className="flex items-end gap-3 md:gap-4">
                      <span className="text-3xl md:text-5xl font-mono font-bold text-white">${(stats.membersCount * 149).toLocaleString()}</span>
                      <span className="text-emerald-400 text-[10px] md:text-sm font-bold mb-2 uppercase tracking-tighter">+8.4% / Mo</span>
                   </div>
                   <div className="mt-8 md:mt-10 grid grid-cols-3 gap-2 md:gap-4">
                      <MembershipMetric label="Silver" value="45%" color="slate" />
                      <MembershipMetric label="Gold" value="35%" color="yellow" />
                      <MembershipMetric label="Platinum" value="20%" color="purple" />
                   </div>
                </div>
                <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 hover:border-purple-500/20 transition-all">
                   <h4 className="text-lg md:text-xl font-serif text-white mb-4 md:mb-6">VIP Vectors</h4>
                   <div className="space-y-3 md:space-y-6">
                      {data.filter(d => d.Client_Type === 'VIP').slice(0, 4).map((v, i) => (
                        <div key={i} className="flex justify-between items-center p-3 md:p-4 bg-white/5 rounded-xl md:rounded-2xl border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer">
                           <div className="flex gap-3 md:gap-4 items-center">
                              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold text-xs">{v.Client_Name[0]}</div>
                              <div className="min-w-0"><p className="text-xs md:text-sm font-bold text-white truncate">{v.Client_Name}</p><p className="text-[8px] md:text-[10px] text-slate-500 uppercase">Score: 98/100</p></div>
                           </div>
                           <ChevronRight className="w-4 h-4 text-slate-500" />
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        );

      case 'retention':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Retention Performance</h3>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <StatCard label="Returning Rate" value={`${stats.retention.toFixed(1)}%`} trend="+3%" icon={<RefreshCw className="w-4 h-4" />} color="emerald" />
                <StatCard label="Churn Estimate" value="12.4%" trend="-2%" icon={<Activity className="w-4 h-4" />} color="pink" />
                <StatCard label="Rebooking Rate" value="64%" trend="+5%" icon={<Calendar className="w-4 h-4" />} color="blue" />
             </div>
             <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-3xl border border-white/5">
                <h4 className="text-lg md:text-xl font-serif text-white mb-6 md:mb-8">Cohort Evolution</h4>
                <div className="h-[250px] md:h-[280px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[{m: 'Jan', r: 42}, {m: 'Feb', r: 48}, {m: 'Mar', r: 55}, {m: 'Apr', r: 68}]}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                         <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                         <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                         <Tooltip contentStyle={{ backgroundColor: '#0f172a' }} />
                         <Line type="monotone" dataKey="r" stroke="#10b981" strokeWidth={4} dot={{r: 6}} />
                      </LineChart>
                   </ResponsiveContainer>
                </div>
             </div>
          </div>
        );

      case 'providers':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Efficiency Index</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {['Dr. Sarah L.', 'Nurse Mia R.', 'Chloe Esth.', 'Dr. James K.'].map((p, i) => (
                  <ProviderCard key={i} name={p} stats={{revenue: 12400, bookings: 42, rating: 4.9}} />
                ))}
             </div>
             <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 hover:border-purple-500/30 transition-all overflow-hidden">
                <h4 className="text-lg md:text-xl font-serif text-white mb-6 md:mb-10">Protocol Mastery</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
                   {['Injectables', 'Laser', 'Facial', 'Body', 'Skin'].map((c, i) => (
                     <div key={i} className="text-center p-4 md:p-6 bg-white/5 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 hover:scale-105 transition-all">
                        <p className="text-[8px] md:text-[10px] font-mono text-slate-500 uppercase mb-2">{c}</p>
                        <p className="text-lg md:text-xl font-bold text-white">{Math.floor(Math.random() * 40 + 60)}%</p>
                        <div className="mt-3 md:mt-4 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                           <div className="h-full bg-purple-500" style={{width: `${Math.random() * 50 + 50}%`}}></div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        );

      case 'staff':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Scheduling Matrix</h3>
             <div className="glass-card p-6 md:p-8 rounded-[1.5rem] md:rounded-3xl border border-white/5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-10">
                   <h4 className="text-lg font-serif text-white flex items-center gap-3"><Clock className="w-5 h-5 text-blue-400" /> Clinical Roster</h4>
                   <div className="flex gap-2 w-full sm:w-auto">
                      <button className="flex-1 sm:flex-none p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-all flex justify-center"><ChevronLeft className="w-4 h-4"/></button>
                      <button className="flex-[3] sm:flex-none px-4 py-2 bg-white/5 text-[10px] md:text-xs font-bold rounded-lg border border-white/10 uppercase">MAY 15, 2024</button>
                      <button className="flex-1 sm:flex-none p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-all flex justify-center"><ChevronRight className="w-4 h-4"/></button>
                   </div>
                </div>
                <div className="space-y-6 md:space-y-8">
                   {['Shift Alpha (08-14)', 'Shift Beta (14-20)'].map((s, i) => (
                     <div key={i} className="bg-white/5 rounded-[1.5rem] md:rounded-[2rem] border border-white/5 p-6 md:p-8 hover:border-blue-500/40 transition-all">
                        <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 md:mb-6">{s}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                           {[1, 2, 3].map(st => (
                             <div key={st} className="p-3 md:p-4 bg-slate-900/60 rounded-xl md:rounded-2xl border border-white/5 flex items-center gap-3 md:gap-4 group cursor-pointer hover:border-purple-500/30 transition-all">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400"><User className="w-4 h-4 md:w-5 md:h-5"/></div>
                                <div><p className="text-xs md:text-sm font-bold text-white">Unit 0{st}</p><p className="text-[8px] md:text-[9px] font-mono text-emerald-400 uppercase">Operational</p></div>
                             </div>
                           ))}
                           <div className="p-3 md:p-4 bg-white/5 border border-dashed border-white/20 rounded-xl md:rounded-2xl flex items-center justify-center text-slate-500 hover:border-white/40 transition-all cursor-pointer text-[10px] font-bold uppercase tracking-tighter">+ Assign</div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        );

      case 'marketing':
        return (
          <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-4 duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Marketing ROI</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <StatCard label="Ad Spend" value="$4,820" icon={<DollarSign className="w-4 h-4" />} color="blue" />
                <StatCard label="Acquisitions" value="124" icon={<Users className="w-4 h-4" />} color="purple" />
                <StatCard label="CAC (Avg)" value="$38.80" icon={<Target className="w-4 h-4" />} color="pink" />
                <StatCard label="ROAS" value="4.2x" icon={<TrendingUp className="w-4 h-4" />} color="emerald" />
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                <div className="lg:col-span-2 glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 hover:border-purple-500/20 transition-all">
                   <h4 className="text-lg md:text-xl font-serif text-white mb-6 md:mb-10">Platform Performance</h4>
                   <div className="space-y-8 md:space-y-10">
                      <PlatformMetric name="Google Search" value={82} color="#3b82f6" spend="$2.1k" />
                      <PlatformMetric name="Instagram Ads" value={94} color="#ec4899" spend="$1.4k" />
                      <PlatformMetric name="Facebook Meta" value={45} color="#1877f2" spend="$800" />
                      <PlatformMetric name="Neural Email" value={98} color="#10b981" spend="$50" />
                   </div>
                </div>
                <div className="glass-card p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 hover:border-emerald-500/20 transition-all">
                   <h4 className="text-lg md:text-xl font-serif text-white mb-6">Source Radar</h4>
                   <div className="h-[200px] md:h-[250px] flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                            <Pie data={[{n: 'Direct', v: 40}, {n: 'Social', v: 30}, {n: 'Search', v: 20}, {n: 'Referral', v: 10}]} dataKey="v" innerRadius={50} outerRadius={70} paddingAngle={8}>
                               {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                            </Pie>
                         </PieChart>
                      </ResponsiveContainer>
                   </div>
                   <div className="space-y-2 mt-4 text-[10px] md:text-[11px] font-mono text-slate-400">
                      <div className="flex justify-between"><span>Direct</span><span className="text-white">40%</span></div>
                      <div className="flex justify-between"><span>Social</span><span className="text-white">30%</span></div>
                   </div>
                </div>
             </div>
          </div>
        );

      case 'reviews':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Patient Sentiment</h3>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <StatCard label="Avg Rating" value="4.9 / 5.0" icon={<Star className="w-4 h-4" />} color="yellow" />
                <StatCard label="Positive Score" value="98.4%" icon={<Heart className="w-4 h-4" />} color="pink" />
                <StatCard label="Review Volume" value="+14 / Mo" icon={<BarChart3 className="w-4 h-4" />} color="blue" />
             </div>
             <div className="space-y-4 md:space-y-6">
                {[1, 2, 3, 4].map(r => (
                  <div key={r} className="glass-card p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 flex flex-col sm:flex-row gap-4 md:gap-8 hover:border-yellow-500/30 transition-all group">
                     <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0"><User className="w-5 h-5 md:w-6 md:h-6 text-slate-500 group-hover:text-yellow-400"/></div>
                     <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-start">
                           <h5 className="text-white font-bold text-base md:text-lg">Patient 0{r}</h5>
                           <span className="text-[9px] font-mono text-slate-500 uppercase">Verified</span>
                        </div>
                        <div className="flex gap-1 text-yellow-500">
                           <Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/><Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/><Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/><Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/><Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/>
                        </div>
                        <p className="text-slate-400 italic text-[13px] md:text-sm leading-relaxed">"Exceptional care and professional guidance during my treatment session. Highly recommend this establishment."</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        );

      case 'alerts':
        return (
          <div className="space-y-4 md:space-y-8 animate-in slide-in-from-bottom-4 duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">System Critical Alerts</h3>
             <div className="space-y-3 md:space-y-4">
                <AlertNotification title="Critical: Inventory" body="Botox 100u units reached safety stock limit (4 units remaining). Procurement required." type="error" />
                <AlertNotification title="Operational: No-Show" body="Injectables unit saw 3 no-shows in the last 4 hours. Recommend verifying bookings." type="warning" />
                <AlertNotification title="VIP: Milestone" body="Client 'Sophia R.' reached VIP Level 3. Neural engine suggests loyalty reward." type="success" />
                <AlertNotification title="System: Sync" body="Neural Engine successfully synchronized with L30D operational data." type="info" />
             </div>
          </div>
        );

      case 'integrations':
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
             <h3 className="text-2xl md:text-3xl font-serif text-white">Clinical Ecosystem</h3>
             <p className="text-slate-400 text-sm max-w-lg">Manage connected sources feeding the Neural Engine.</p>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 pt-4 md:pt-6">
                <IntegrationPanel name="Stripe Billing" status="Connected" health="100%" icon={<CreditCard className="w-6 h-6"/>} />
                <IntegrationPanel name="Google Calendar" status="Connected" health="98%" icon={<Calendar className="w-6 h-6"/>} />
                <IntegrationPanel name="Neural Email" status="Connected" health="100%" icon={<Mail className="w-6 h-6"/>} />
                <IntegrationPanel name="Social Graph" status="Syncing" health="84%" icon={<Globe2 className="w-6 h-6"/>} />
                <IntegrationPanel name="Twilio Voice" status="Connected" health="100%" icon={<Phone className="w-6 h-6"/>} />
                <IntegrationPanel name="Legacy CRM" status="Standby" health="--" icon={<Layers className="w-6 h-6"/>} />
             </div>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6 md:space-y-8 animate-in slide-in-from-top-4 duration-500">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-2xl md:text-3xl font-serif text-white">Reports Center</h3>
                <button className="w-full sm:w-auto bg-purple-600 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-purple-500 transition-all text-xs uppercase"><Download className="w-4 h-4"/> EXPORT DASHBOARD</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <ReportDocument name="Profitability Audit" date="APRIL 2024" format="PDF / XLSX" type="FINANCIAL" />
                <ReportDocument name="Provider Index" date="WEEKLY SYNC" format="PDF" type="OPERATIONAL" />
                <ReportDocument name="Attribution Map" date="Q1 2024" format="XLSX" type="MARKETING" />
                <ReportDocument name="Sentiment Digest" date="MONTHLY" format="PDF" type="EXPERIENCE" />
             </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center min-h-[50vh] md:min-h-[60vh] px-4">
            <div className="text-center space-y-4 max-w-md">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-white/5 border border-white/10 rounded-2xl mx-auto flex items-center justify-center text-slate-500"><ShieldCheck className="w-6 h-6 md:w-8 md:h-8" /></div>
              <h3 className="text-lg md:text-xl font-serif text-white uppercase tracking-widest">Accessing Subsystem...</h3>
              <p className="text-slate-500 text-xs md:text-sm">This module is currently initializing operational data parameters.</p>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mt-6"><div className="h-full bg-purple-600 w-1/3 animate-pulse"></div></div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans cyber-grid relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden animate-in fade-in duration-300" 
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar (Responsive Drawer) */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-slate-900/95 backdrop-blur-3xl border-r border-white/10 flex flex-col z-[50] overflow-y-auto custom-scrollbar shadow-[20px_0_60px_rgba(0,0,0,0.6)]
        transition-transform duration-300 lg:static lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 md:p-8 sticky top-0 bg-slate-900/95 backdrop-blur-3xl z-40 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600 rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.5)]">
                <Zap className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h1 className="text-xl md:text-2xl font-serif font-bold tracking-tighter text-white">DAWN <span className="text-purple-400">MEDSPA</span></h1>
            </div>
            <button onClick={closeSidebar} className="p-2 hover:bg-white/10 rounded-lg text-slate-500 lg:hidden">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 md:py-8 space-y-1">
          <SidebarButton view="executive" icon={<LayoutDashboard className="w-5 h-5" />} label="Executive Command" />
          <SidebarButton view="revenue" icon={<DollarSign className="w-5 h-5" />} label="Revenue Intelligence" />
          <SidebarButton view="ai-insights" icon={<Sparkles className="w-5 h-5" />} label="AI Insights" badge="LIVE" />
          <div className="h-px bg-white/5 my-4 mx-4"></div>
          <SidebarButton view="appointments" icon={<Calendar className="w-5 h-5" />} label="Appointments" />
          <SidebarButton view="calls" icon={<PhoneCall className="w-5 h-5" />} label="Call Intelligence" />
          <SidebarButton view="online" icon={<Globe2 className="w-5 h-5" />} label="Online Bookings" />
          <div className="h-px bg-white/5 my-4 mx-4"></div>
          <SidebarButton view="clients" icon={<Users className="w-5 h-5" />} label="Clients" />
          <SidebarButton view="vip" icon={<Award className="w-5 h-5" />} label="VIP & Memberships" />
          <SidebarButton view="retention" icon={<Activity className="w-5 h-5" />} label="Retention" />
          <div className="h-px bg-white/5 my-4 mx-4"></div>
          <SidebarButton view="providers" icon={<Briefcase className="w-5 h-5" />} label="Providers" />
          <SidebarButton view="staff" icon={<Clock className="w-5 h-5" />} label="Staff Scheduling" />
          <SidebarButton view="marketing" icon={<Target className="w-5 h-5" />} label="Marketing ROI" />
          <div className="h-px bg-white/5 my-4 mx-4"></div>
          <SidebarButton view="reviews" icon={<Star className="w-5 h-5" />} label="Reviews" />
          <SidebarButton view="alerts" icon={<Bell className="w-5 h-5" />} label="Alerts" badge="3" />
          <SidebarButton view="integrations" icon={<Layers className="w-5 h-5" />} label="Integrations" />
          <SidebarButton view="reports" icon={<FileText className="w-5 h-5" />} label="Reports" />
        </nav>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col overflow-hidden relative w-full">
        <header className="h-16 md:h-20 bg-slate-900/50 border-b border-white/10 px-4 md:px-10 flex items-center justify-between z-20 sticky top-0 backdrop-blur-md shadow-sm">
          <div className="flex items-center gap-3 md:gap-4">
             <button onClick={toggleSidebar} className="p-2 hover:bg-white/10 rounded-lg text-slate-200 lg:hidden">
                <Menu className="w-6 h-6" />
             </button>
             <div className="hidden sm:block text-[9px] md:text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest bg-purple-500/10 px-2 md:px-3 py-1 md:py-1.5 rounded-full border border-purple-500/30">L5 ACCESS</div>
             <h2 className="text-sm md:text-lg font-serif text-white tracking-widest uppercase truncate max-w-[150px] md:max-w-none">{activeTab.replace('-', ' ')}</h2>
          </div>
          <div className="flex items-center gap-3 md:gap-6">
            <button onClick={handleAnalyze} className="hidden sm:flex bg-purple-600 hover:bg-purple-500 text-white px-4 md:px-6 py-2 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]">AI SYNC</button>
            <button onClick={handleAnalyze} className="sm:hidden bg-purple-600 text-white p-2 rounded-full transition-transform active:scale-90"><Sparkles className="w-4 h-4"/></button>
            <div className="flex items-center gap-2 md:gap-3 pl-3 md:pl-6 border-l border-white/10 group cursor-pointer hover:bg-white/5 py-1 md:py-2 pr-2 md:pr-4 rounded-xl transition-all">
              <div className="text-right hidden sm:block">
                 <p className="text-[10px] md:text-[11px] font-bold text-white group-hover:text-purple-300 transition-colors">Executive Admin</p>
                 <p className="text-[8px] md:text-[9px] font-mono text-slate-500 uppercase">JD</p>
              </div>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-[10px] md:text-xs font-bold shadow-lg border border-white/10">JD</div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar scroll-smooth">
          {renderContent()}
        </div>
      </main>

      {/* Responsive Client Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md bg-black/80 animate-in fade-in duration-300">
           <div className="glass-card w-full max-w-lg rounded-[1.5rem] md:rounded-[2.5rem] border border-purple-500/40 overflow-hidden shadow-[0_0_100px_rgba(139,92,246,0.4)] animate-in zoom-in-95 duration-300">
              <div className="p-6 md:p-8 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-600/10 to-transparent">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-purple-600/20 rounded-lg"><User className="w-5 h-5 text-purple-400"/></div>
                   <h3 className="text-xl md:text-2xl font-serif text-white uppercase tracking-tight">Client Matrix</h3>
                 </div>
                 <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-white/10 rounded-full text-slate-500 hover:text-white transition-all"><X className="w-6 h-6" /></button>
              </div>
              <div className="p-6 md:p-10 space-y-6 md:space-y-8">
                 <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 text-center sm:text-left">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-slate-800 flex items-center justify-center font-bold text-2xl md:text-3xl border border-white/10 shadow-inner overflow-hidden">
                       {selectedClient.Avatar_Url ? <img src={selectedClient.Avatar_Url} className="w-full h-full object-cover" /> : selectedClient.Client_Name[0]}
                    </div>
                    <div>
                       <h4 className="text-xl md:text-2xl font-serif text-white mb-2">{selectedClient.Client_Name}</h4>
                       <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                          <span className="text-[9px] font-mono bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2.5 py-1 rounded-full uppercase font-bold tracking-widest">{selectedClient.Client_Type}</span>
                          <span className="text-[9px] font-mono bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2.5 py-1 rounded-full uppercase font-bold tracking-widest">LTV: ${(selectedClient.Revenue * 4.2).toFixed(0)}</span>
                       </div>
                       <p className="text-slate-400 text-[11px] md:text-xs mt-3 md:mt-4 font-mono uppercase tracking-widest border-t border-white/5 pt-3 md:pt-4">{selectedClient.Treatment_Type}</p>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    <button className="py-4 md:py-5 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold uppercase text-[10px] md:text-[11px] tracking-widest shadow-lg transition-all active:scale-95 shadow-purple-500/20">Verify Check-In</button>
                    <button className="py-4 md:py-5 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 rounded-2xl font-bold uppercase text-[10px] md:text-[11px] tracking-widest transition-all active:scale-95">Adjust Schedule</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.4); }
      `}</style>
    </div>
  );
};

// Responsive StatCard
const StatCard = ({ label, value, trend, icon, color }: any) => (
  <div className={`glass-card p-5 md:p-6 rounded-2xl md:rounded-3xl border border-white/5 hover:border-${color}-500/50 hover:bg-gradient-to-br hover:from-${color}-500/5 hover:to-transparent transition-all duration-500 group relative overflow-hidden shadow-sm hover:shadow-xl`}>
    <div className="flex justify-between items-start mb-3 md:mb-4 relative z-10">
      <p className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">{label}</p>
      <div className={`p-1.5 md:p-2 rounded-xl bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-all duration-500`}>{icon}</div>
    </div>
    <div className="flex items-end justify-between relative z-10">
      <h4 className="text-xl md:text-2xl font-mono font-bold text-white tracking-tighter group-hover:scale-105 transition-transform origin-left">{value}</h4>
      <span className="text-[8px] md:text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 md:px-2 py-0.5 rounded-full border border-emerald-500/20 transition-all">{trend}</span>
    </div>
    <div className={`absolute bottom-0 right-0 w-24 h-24 bg-${color}-500/5 rounded-full -mb-12 -mr-12 blur-2xl group-hover:bg-${color}-500/10 transition-all duration-700`}></div>
  </div>
);

const LeakageItem = ({ label, amount, color }: any) => (
  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-pink-500/30 hover:bg-pink-500/5 transition-all group">
     <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full bg-${color}-500 group-hover:scale-150 transition-transform`}></div>
        <span className="text-[12px] md:text-sm text-slate-300 font-medium group-hover:text-white transition-colors">{label}</span>
     </div>
     <span className="text-[12px] md:text-sm font-mono font-bold text-pink-400 group-hover:text-pink-300 transition-colors">${amount}</span>
  </div>
);

const FunnelStep = ({ label, count, percent, color }: any) => (
  <div className="space-y-2 md:space-y-3 group cursor-default">
    <div className="flex justify-between text-[10px] md:text-xs font-mono">
      <span className="text-slate-400 group-hover:text-white transition-colors">{label}</span>
      <span className="text-white font-bold">{count} ({percent}%)</span>
    </div>
    <div className="h-2 md:h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
      <div className="h-full transition-all duration-1000 shadow-lg" style={{width: `${percent}%`, backgroundColor: color}}></div>
    </div>
  </div>
);

const ClientProfileCard = ({ client, onClick }: any) => (
   <div onClick={onClick} className="glass-card p-5 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 hover:border-purple-500/40 hover:bg-purple-500/5 transition-all group cursor-pointer shadow-sm hover:shadow-lg">
      <div className="flex gap-4 items-center">
         <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-slate-800 flex items-center justify-center font-bold text-base md:text-xl border border-white/10 group-hover:border-purple-500/50 transition-all overflow-hidden shrink-0">
            {client.Avatar_Url ? <img src={client.Avatar_Url} className="w-full h-full object-cover group-hover:scale-110 transition-transform" /> : client.Client_Name[0]}
         </div>
         <div className="min-w-0">
            <h5 className="text-[14px] md:text-base text-white font-bold group-hover:text-purple-300 transition-colors truncate">{client.Client_Name}</h5>
            <p className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase tracking-tighter truncate">Yield: ${client.Revenue}</p>
            <div className="flex gap-1 md:gap-2 mt-2">
               <span className="text-[7px] md:text-[8px] px-1.5 md:px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded uppercase font-bold">{client.Client_Type}</span>
               {client.Membership_Status === 'Yes' && <span className="text-[7px] md:text-[8px] px-1.5 md:px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded uppercase font-bold">MEMBER</span>}
            </div>
         </div>
      </div>
   </div>
);

const ProviderCard = ({ name, stats }: any) => (
   <div className="glass-card p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 hover:border-purple-500/50 transition-all text-center group">
      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-slate-800 mx-auto mb-4 md:mb-6 border border-white/10 group-hover:border-purple-500 transition-all flex items-center justify-center font-serif text-xl md:text-2xl text-white group-hover:scale-110 duration-500">{name[0]}</div>
      <h5 className="text-white font-bold text-base md:text-lg mb-1">{name}</h5>
      <p className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] mb-4 md:mb-6">Status: <span className="text-emerald-400">ACTIVE</span></p>
      <div className="grid grid-cols-2 gap-2 pt-4 md:pt-6 border-t border-white/5">
         <div className="text-center">
            <p className="text-[8px] md:text-[9px] font-mono text-slate-500 uppercase">Rev</p>
            <p className="text-xs md:text-sm font-bold text-purple-400">${stats.revenue.toLocaleString()}</p>
         </div>
         <div className="text-center">
            <p className="text-[8px] md:text-[9px] font-mono text-slate-500 uppercase">Rating</p>
            <div className="flex justify-center gap-0.5 text-yellow-500 text-[10px] md:text-[11px] font-bold"><Star className="w-2.5 h-2.5 md:w-3 md:h-3 fill-current"/>{stats.rating}</div>
         </div>
      </div>
   </div>
);

const PlatformMetric = ({ name, value, spend, color }: any) => (
   <div className="space-y-2 md:space-y-3 group cursor-default">
      <div className="flex justify-between items-center">
         <span className="text-[12px] md:text-sm text-white font-bold group-hover:text-purple-300 transition-colors">{name}</span>
         <span className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase">Spend: {spend}</span>
      </div>
      <div className="h-2.5 md:h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
         <div className="h-full shadow-[0_0_10px_rgba(255,255,255,0.1)] transition-all duration-1000" style={{width: `${value}%`, backgroundColor: color}}></div>
      </div>
   </div>
);

const MembershipMetric = ({ label, value, color }: any) => {
   const cMap: Record<string, string> = { 'slate': '#94a3b8', 'yellow': '#f59e0b', 'purple': '#a855f7' };
   return (
      <div className="text-center group cursor-default">
         <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl mx-auto mb-2 md:mb-3 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform`} style={{backgroundColor: `${cMap[color]}20`}}>
            <Award className="w-4 h-4 md:w-5 md:h-5" style={{color: cMap[color]}} />
         </div>
         <p className="text-[8px] md:text-[9px] font-mono text-slate-500 uppercase mb-1">{label}</p>
         <p className="text-[13px] md:text-sm text-white font-bold">{value}</p>
      </div>
   );
};

const AlertNotification = ({ title, body, type }: any) => {
   const configs: Record<string, any> = {
      'error': { color: 'pink', icon: <AlertCircle className="w-5 h-5"/> },
      'warning': { color: 'orange', icon: <Signal className="w-5 h-5"/> },
      'success': { color: 'emerald', icon: <CheckCircle2 className="w-5 h-5"/> },
      'info': { color: 'blue', icon: <Cpu className="w-5 h-5"/> }
   };
   const { color, icon } = configs[type] || configs['info'];
   return (
      <div className={`p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] bg-${color}-500/5 border border-${color}-500/20 flex gap-4 md:gap-6 items-start hover:bg-${color}-500/10 hover:border-${color}-500/40 transition-all group cursor-default shadow-sm`}>
         <div className={`p-2.5 md:p-3 bg-${color}-500/10 text-${color}-400 rounded-xl md:rounded-2xl group-hover:scale-110 transition-transform`}>{icon}</div>
         <div>
            <h6 className={`text-[12px] md:text-sm font-bold text-${color}-400 uppercase tracking-widest mb-1`}>{title}</h6>
            <p className="text-[12px] md:text-sm text-slate-400 leading-relaxed">{body}</p>
         </div>
      </div>
   );
};

const IntegrationPanel = ({ name, status, health, icon }: any) => (
   <div className="glass-card p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center group hover:border-purple-500/30 hover:bg-white/[0.02] transition-all shadow-md">
      <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500 mb-4 md:mb-6 group-hover:text-purple-400 group-hover:scale-110 transition-all border border-white/10">{icon}</div>
      <h6 className="text-sm md:text-base text-white font-bold mb-1 group-hover:text-purple-300 transition-colors">{name}</h6>
      <p className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3 md:mb-4">Health: <span className="text-emerald-400">{health}</span></p>
      <span className={`text-[9px] md:text-[10px] font-bold px-4 py-1.5 rounded-full border ${status === 'Connected' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-purple-500/30 text-purple-400 bg-purple-500/5'} group-hover:scale-105 transition-transform uppercase tracking-tighter`}>{status}</span>
   </div>
);

const ReportDocument = ({ name, date, format, type }: any) => (
   <div className="glass-card p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-purple-500/40 hover:bg-white/[0.03] transition-all group shadow-md">
      <div className="flex gap-4 md:gap-6 items-center w-full sm:w-auto">
         <div className="w-12 h-12 md:w-14 md:h-14 bg-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-purple-400 group-hover:rotate-12 transition-all border border-white/10 shrink-0"><FileText className="w-5 h-5 md:w-6 md:h-6"/></div>
         <div className="min-w-0">
            <div className="flex gap-2 mb-1">
               <span className="text-[8px] md:text-[9px] font-bold bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded uppercase">{type}</span>
            </div>
            <h6 className="text-[13px] md:text-sm text-white font-bold group-hover:text-purple-300 transition-colors truncate">{name}</h6>
            <p className="text-[9px] md:text-[10px] font-mono text-slate-500 uppercase tracking-widest">{date} • {format}</p>
         </div>
      </div>
      <button className="w-full sm:w-auto p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white hover:bg-purple-600 transition-all active:scale-90 flex justify-center"><Download className="w-5 h-5"/></button>
   </div>
);

export default App;
