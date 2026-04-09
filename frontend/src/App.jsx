import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Charts from './components/Charts';
import { INITIAL_DATA } from './utils/constants';
import { fetchExpenses, addExpenseApi, deleteExpenseApi } from './services/api';
import { 
  Bell, Search, User, LayoutDashboard, List, 
  BarChart3, Settings, LogOut, AlertCircle, ChevronRight, CloudOff, Cloud
} from 'lucide-react';
import { DashboardSkeleton, ChartSkeleton, ListSkeleton } from './components/Skeleton';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloudSyncing, setIsCloudSyncing] = useState(true);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      // 1. Try to fetch from API
      const data = await fetchExpenses();
      setExpenses(data);
      setIsCloudSyncing(true);
      localStorage.setItem('spendly_expenses', JSON.stringify(data));
    } catch (err) {
      // 2. Fallback to LocalStorage if API fails
      console.warn('Backend unavailable, falling back to local storage');
      const localData = localStorage.getItem('spendly_expenses');
      if (localData) {
        setExpenses(JSON.parse(localData));
      } else {
        // 3. Use Initial Data if nothing in LocalStorage
        setExpenses(INITIAL_DATA);
        localStorage.setItem('spendly_expenses', JSON.stringify(INITIAL_DATA));
      }
      setIsCloudSyncing(false);
    } finally {
      setIsLoading(false);
    }
  };

  const addExpense = async (newExpense) => {
    const tempId = Math.random().toString(36).substr(2, 9);
    const localExpense = { ...newExpense, _id: tempId };
    
    // Update UI immediately (Optimistic)
    const updatedExpenses = [localExpense, ...expenses];
    setExpenses(updatedExpenses);
    localStorage.setItem('spendly_expenses', JSON.stringify(updatedExpenses));

    try {
      const added = await addExpenseApi(newExpense);
      // Replace temp local item with actual backend item if sync succeeds
      setExpenses(prev => [added, ...prev.filter(e => e._id !== tempId)]);
    } catch (err) {
      console.warn('Sync failed, expense saved locally');
      setIsCloudSyncing(false);
    }
  };

  const deleteExpense = async (id) => {
    // Update local state immediately
    const updatedExpenses = expenses.filter(exp => exp._id !== id);
    setExpenses(updatedExpenses);
    localStorage.setItem('spendly_expenses', JSON.stringify(updatedExpenses));

    try {
      await deleteExpenseApi(id);
    } catch (err) {
      console.warn('Sync failed, record removed locally');
      setIsCloudSyncing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans antialiased text-slate-900 overflow-x-hidden">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-80 bg-slate-900 flex flex-col transform transition-all duration-500 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-10 flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3 group hover:rotate-0 transition-transform cursor-pointer">
            <span className="text-white font-black text-2xl">S</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black text-white tracking-tight">Spend<span className="text-blue-500">ly</span></span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] leading-tight">Smart Finance</span>
          </div>
        </div>

        <nav className="flex-1 px-6 space-y-2">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="Overview" active={activeTab === 'dashboard'} onClick={() => {setActiveTab('dashboard'); setIsMobileMenuOpen(false);}} />
          <SidebarItem icon={<List size={20} />} label="Transactions" active={activeTab === 'list'} onClick={() => {setActiveTab('list'); setIsMobileMenuOpen(false);}} />
          <SidebarItem icon={<BarChart3 size={20} />} label="Analytics" active={activeTab === 'reports'} onClick={() => {setActiveTab('reports'); setIsMobileMenuOpen(false);}} />
          <div className="mt-8 mb-4 px-4"><span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Management</span></div>
          <SidebarItem icon={<Settings size={20} />} label="Security" />
          <SidebarItem icon={<User size={20} />} label="Profile" />
        </nav>

        <div className="p-8 mt-auto">
            <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5 relative overflow-hidden group mb-6 text-center">
                <div className="relative z-10 flex flex-col items-center">
                    {isCloudSyncing ? (
                      <div className="flex items-center text-emerald-400 text-[9px] font-bold uppercase tracking-widest mb-2 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                        <Cloud size={10} className="mr-1.5" /> Cloud Active
                      </div>
                    ) : (
                      <div className="flex items-center text-amber-400 text-[9px] font-bold uppercase tracking-widest mb-2 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
                        <CloudOff size={10} className="mr-1.5" /> Local Demo Mode
                      </div>
                    )}
                    <p className="text-white text-sm font-bold mb-1">Backup status</p>
                    <p className="text-slate-400 text-[9px] font-medium mb-4">
                      {isCloudSyncing ? "Data is synced to MongoDB" : "Saving data to browser memory"}
                    </p>
                    {!isCloudSyncing && <button onClick={loadExpenses} className="bg-white/10 text-white hover:bg-white hover:text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black block w-full transition-all">Retry Cloud Sync</button>}
                </div>
            </div>
            <SidebarItem icon={<LogOut size={20} />} label="Logout" danger />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-80 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-28 flex items-center justify-between px-10 sticky top-0 z-30 bg-slate-50/80 backdrop-blur-xl">
          <div className="flex items-center space-x-6">
             <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-4 bg-white shadow-sm ring-1 ring-slate-200 rounded-2xl text-slate-900 active:scale-95 transition-transform">
                <LayoutDashboard size={24} />
             </button>
             <div className="hidden md:flex items-center bg-white ring-1 ring-slate-200 rounded-2xl px-5 py-3.5 w-[450px] shadow-sm focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <Search className="text-slate-400 w-5 h-5 mr-3" />
                <input type="text" placeholder="Search transactions, bills, or categories..." className="bg-transparent border-none outline-none text-sm w-full font-medium" />
             </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="relative p-4 bg-white ring-1 ring-slate-200 rounded-2xl shadow-sm hover:bg-slate-50 transition-all">
              <Bell className="w-5 h-5 text-slate-600" />
              <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center p-1.5 bg-white ring-1 ring-slate-200 rounded-full shadow-sm hover:ring-blue-200 transition-all cursor-pointer group">
              <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white ring-4 ring-slate-50 overflow-hidden">
                <img src="https://ui-avatars.com/api/?name=Abhinav+Kumar&background=0f172a&color=fff" alt="User" />
              </div>
              <div className="px-3 hidden sm:block">
                <p className="text-xs font-black leading-none text-slate-900">Abhinav Kumar</p>
                <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-1">Founding Member</p>
              </div>
              <ChevronRight size={14} className="mr-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-10 flex-1 max-w-[1600px] w-full mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
          >
            <div>
              <p className="text-blue-600 text-xs font-black uppercase tracking-[0.3em] mb-2 px-1">Control Hub</p>
              <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">Master your money.</h1>
              <p className="text-slate-400 font-medium text-lg mt-2">Welcome back. Insights from 34 sources are ready.</p>
            </div>
            <div className="flex space-x-3">
                <button className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm hover:shadow-2xl shadow-slate-200 transition-all active:scale-95">Generate Report</button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {isLoading ? (
                <motion.div key="loader" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <DashboardSkeleton />
                    <ChartSkeleton />
                    <ListSkeleton />
                </motion.div>
            ) : (
                <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    {activeTab === 'dashboard' && (
                        <>
                        <Dashboard expenses={expenses} />
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 mt-10">
                            <div className="xl:col-span-2 space-y-10">
                            <Charts expenses={expenses} />
                            <ExpenseList expenses={expenses} onDeleteExpense={deleteExpense} />
                            </div>
                            <div className="xl:col-span-1">
                            <div className="sticky top-40">
                                <ExpenseForm onAddExpense={addExpense} />
                            </div>
                            </div>
                        </div>
                        </>
                    )}
                    {activeTab === 'list' && <div className="max-w-6xl mx-auto"><ExpenseList expenses={expenses} onDeleteExpense={deleteExpense} /></div>}
                    {activeTab === 'reports' && <Charts expenses={expenses} />}
                </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

const SidebarItem = ({ icon, label, active, danger, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all group ${
      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 
      danger ? 'text-rose-400 hover:bg-rose-500/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <div className="flex items-center space-x-4">
        <span className={active ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'}>{icon}</span>
        <span className="text-xs font-black uppercase tracking-[0.1em]">{label}</span>
    </div>
    {active && <ChevronRight size={14} className="text-white/50" />}
  </button>
);

export default App;
