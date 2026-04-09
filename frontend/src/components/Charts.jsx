import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  XAxis, YAxis, Tooltip, 
  CartesianGrid, AreaChart, Area 
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#64748b'];

const Charts = ({ expenses }) => {
  if (!expenses || expenses.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-20 rounded-[2.5rem] shadow-premium border border-slate-100 flex flex-col items-center justify-center text-slate-400 lg:col-span-2">
            <div className="w-20 h-20 bg-slate-50 rounded-full mb-6 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-slate-200 border-dashed rounded-full"></div>
            </div>
            <p className="text-lg font-bold text-slate-900 mb-2">Insight visualization pending</p>
            <p className="text-slate-400 text-sm max-w-xs text-center">Charts will populate automatically once you record more transactions.</p>
        </div>
      </div>
    );
  }

  const categoryData = expenses.reduce((acc, curr) => {
    const found = acc.find(item => item.name === curr.category);
    if (found) found.value += parseFloat(curr.amount);
    else acc.push({ name: curr.category, value: parseFloat(curr.amount) });
    return acc;
  }, []);

  const dailyData = expenses.reduce((acc, curr) => {
    const dateObj = typeof curr.date === 'string' ? parseISO(curr.date) : new Date(curr.date);
    const dateLabel = format(dateObj, 'MMM dd');
    const found = acc.find(item => item.date === dateLabel);
    if (found) found.amount += parseFloat(curr.amount);
    else acc.push({ date: dateLabel, amount: parseFloat(curr.amount) });
    return acc;
  }, []).sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <ChartCard title="Distribution" subtitle="Spending by Category">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%" cy="50%"
              innerRadius={80}
              outerRadius={120}
              paddingAngle={8}
              stroke="none"
              dataKey="value"
              animationDuration={1500}
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Cash Flow" subtitle="Spending Trends">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} 
              dy={15}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#3b82f6" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorAmount)"
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
};

const ChartCard = ({ title, subtitle, children }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-100 flex flex-col"
  >
    <div className="mb-8">
      <h3 className="text-2xl font-black text-slate-900 leading-none mb-1">{title}</h3>
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{subtitle}</p>
    </div>
    <div className="h-[300px] w-full">
      {children}
    </div>
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-2xl backdrop-blur-xl">
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{label || payload[0].name}</p>
        <p className="text-white text-lg font-black">${payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

export default Charts;
