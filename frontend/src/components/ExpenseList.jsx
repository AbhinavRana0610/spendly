import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, Truck, FileText, Utensils, MoreHorizontal, Inbox } from 'lucide-react';
import { format } from 'date-fns';

const categoryIcons = {
  Food: <Utensils className="w-5 h-5" />,
  Travel: <Truck className="w-5 h-5" />,
  Bills: <FileText className="w-5 h-5" />,
  Shopping: <ShoppingBag className="w-5 h-5" />,
  Others: <MoreHorizontal className="w-5 h-5" />
};

const categoryColors = {
  Food: 'bg-orange-100 text-orange-600',
  Travel: 'bg-blue-100 text-blue-600',
  Bills: 'bg-emerald-100 text-emerald-600',
  Shopping: 'bg-purple-100 text-purple-600',
  Others: 'bg-slate-100 text-slate-600'
};

const ExpenseList = ({ expenses, onDeleteExpense }) => {
  return (
    <div className="bg-white rounded-[2.5rem] shadow-premium border border-slate-100 overflow-hidden">
      <div className="p-8 border-b border-slate-50 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-900 leading-none mb-1">Activity</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Transaction History</p>
        </div>
        <button className="text-blue-600 text-xs font-black uppercase tracking-widest hover:text-blue-700 p-2 hover:bg-blue-50 rounded-xl transition-all">Export CSV</button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left bg-slate-50/50">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Date</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Amount</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            <AnimatePresence mode='popLayout'>
              {expenses.length === 0 ? (
                <motion.tr 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="bg-white"
                >
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                            <Inbox size={40} />
                        </div>
                        <div>
                            <p className="text-lg font-bold text-slate-900">No expenses yet</p>
                            <p className="text-slate-400 text-sm">Start tracking your money 💸</p>
                        </div>
                    </div>
                  </td>
                </motion.tr>
              ) : (
                expenses.map((expense) => (
                  <motion.tr 
                    key={expense._id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center">
                        <div className={`p-3 rounded-2xl mr-4 transition-transform group-hover:scale-110 duration-300 shadow-sm ${categoryColors[expense.category]}`}>
                          {categoryIcons[expense.category]}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{expense.note || expense.category}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Ref: {expense._id.slice(-6)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-wider">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                        <p className="text-sm font-bold text-slate-600">{format(new Date(expense.date), 'MMM dd')}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{format(new Date(expense.date), 'yyyy')}</p>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className="text-lg font-black text-slate-900">
                        -${parseFloat(expense.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex justify-center">
                        <motion.button 
                            whileHover={{ scale: 1.1, backgroundColor: '#fff1f2', color: '#f43f5e' }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => onDeleteExpense(expense._id)}
                            className="p-3 text-slate-400 rounded-2xl transition-all border border-transparent hover:border-rose-100 shadow-sm"
                        >
                            <Trash2 className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpenseList;
