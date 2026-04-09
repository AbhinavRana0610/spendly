import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, TrendingUp, CreditCard, Brain, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { generateInsights } from '../services/aiService';

const Dashboard = ({ expenses }) => {
  const [activeInsightIndex, setActiveInsightIndex] = useState(0);
  const insights = generateInsights(expenses);

  useEffect(() => {
    if (insights.length <= 1) return;
    const interval = setInterval(() => {
      setActiveInsightIndex((prev) => (prev + 1) % insights.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [insights.length]);

  const monthlyTotal = expenses
    .filter(exp => new Date(exp.date).getMonth() === new Date().getMonth())
    .reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
    >
      <StatCard 
        variants={item}
        icon={<Wallet className="w-6 h-6" />}
        label="Total Balance"
        value="$12,450.00"
        trend="+2.5%"
        isUp={true}
        color="blue"
      />

      <StatCard 
        variants={item}
        icon={<TrendingUp className="w-6 h-6" />}
        label="Monthly Spend"
        value={`$${monthlyTotal.toLocaleString()}`}
        trend="-12%"
        isUp={false}
        color="rose"
        highlight={true}
      />

      <StatCard 
        variants={item}
        icon={<CreditCard className="w-6 h-6" />}
        label="Transactions"
        value={expenses.length.toString()}
        trend={`+${expenses.filter(e => new Date(e.date) > new Date(Date.now() - 7*24*60*60*1000)).length} this week`}
        color="emerald"
      />

      <motion.div 
        variants={item} 
        className="bg-slate-900 p-6 rounded-[2rem] shadow-2xl flex items-center space-x-4 relative overflow-hidden group border border-slate-800"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent opacity-50 group-hover:opacity-70 transition-opacity"></div>
        <div className="p-3 bg-white/10 rounded-2xl relative z-10 backdrop-blur-xl">
          <Brain className="w-6 h-6 text-blue-400" />
        </div>
        <div className="text-white flex-1 relative z-10">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">AI Analyst</p>
          <div className="h-10 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {insights.length > 0 ? (
                <motion.p 
                  key={activeInsightIndex}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  className="text-sm font-semibold leading-snug absolute"
                >
                  {insights[activeInsightIndex]?.text}
                </motion.p>
              ) : (
                <p className="text-sm font-semibold opacity-50">Analyzing trends...</p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const StatCard = ({ icon, label, value, trend, isUp, color, variants, highlight }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  };

  return (
    <motion.div 
      variants={variants}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`p-6 rounded-[2rem] border bg-white shadow-sm hover:shadow-xl transition-all duration-300 ${highlight ? 'ring-2 ring-blue-100' : ''}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colors[color]}`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-lg ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {isUp ? <ArrowUpRight size={14} className="mr-0.5" /> : <ArrowDownRight size={14} className="mr-0.5" />}
            {trend}
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
      </div>
    </motion.div>
  );
};

export default Dashboard;
