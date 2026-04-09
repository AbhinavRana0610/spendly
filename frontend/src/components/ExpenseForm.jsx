import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { categories } from '../utils/constants';
import { suggestCategory } from '../services/aiService';
import { parseVoiceResult } from '../utils/voiceParser';
import { PlusCircle, Loader2, Sparkles, Mic, MicOff, CheckCircle, AlertCircle, DollarSign, Calendar, Tag, FileText } from 'lucide-react';

const ExpenseForm = ({ onAddExpense }) => {
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    note: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [isLoading, setIsLoading] = useState(false);
  const [suggested, setSuggested] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState(null);

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Voice recognition not supported');

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => { setIsListening(true); setVoiceStatus(null); };
    recognition.onresult = (event) => {
      const { amount, category, note } = parseVoiceResult(event.results[0][0].transcript);
      if (amount || category) {
        setFormData(prev => ({ ...prev, amount: amount || prev.amount, category: category || prev.category, note: note || prev.note }));
        setVoiceStatus('success');
      } else setVoiceStatus('error');
      setIsListening(false);
    };
    recognition.onerror = () => { setIsListening(false); setVoiceStatus('error'); };
    recognition.start();
  };

  const handleNoteChange = (e) => {
    const note = e.target.value;
    setFormData({ ...formData, note });
    const suggestedCat = suggestCategory(note);
    if (suggestedCat && suggestedCat !== formData.category) {
      setFormData(prev => ({ ...prev, category: suggestedCat }));
      setSuggested(true);
      setTimeout(() => setSuggested(false), 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.date) return;
    setIsLoading(true);
    await onAddExpense({ ...formData, amount: parseFloat(formData.amount) });
    setFormData({ amount: '', category: 'Food', note: '', date: new Date().toISOString().split('T')[0] });
    setIsLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-slate-100 flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 leading-none mb-1">New Expense</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Transaction Entry</p>
        </div>
        
        <button
          type="button"
          onClick={startVoiceInput}
          disabled={isListening}
          className={`p-4 rounded-2xl transition-all relative group ${
            isListening ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-900 hover:text-white'
          }`}
        >
          {isListening ? <MicOff size={20} className="animate-pulse" /> : <Mic size={20} />}
          <AnimatePresence>
            {voiceStatus && (
              <motion.div 
                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${voiceStatus === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}
              >
                {voiceStatus === 'success' ? <CheckCircle size={10} className="text-white" /> : <AlertCircle size={10} className="text-white" />}
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col">
        <InputGroup label="Amount" icon={<DollarSign size={18} />}>
          <input
            type="number" step="0.01" required
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-lg font-bold"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => setFormData({...formData, amount: e.target.value})}
          />
        </InputGroup>

        <InputGroup label="Category" icon={<Tag size={18} />}>
          <select
            className="w-full pl-12 pr-10 py-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 outline-none appearance-none font-semibold text-slate-700"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </InputGroup>

        <InputGroup label="Date" icon={<Calendar size={18} />}>
          <input
            type="date" required
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 outline-none font-semibold"
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
          />
        </InputGroup>

        <InputGroup 
            label="Note" 
            icon={<FileText size={18} />} 
            badge={suggested && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center animate-bounce"><Sparkles size={8} className="mr-1" /> Smart</span>}
        >
          <textarea
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 outline-none resize-none font-medium text-sm"
            rows="3"
            placeholder="What was this for?"
            value={formData.note}
            onChange={handleNoteChange}
          ></textarea>
        </InputGroup>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full bg-slate-900 hover:bg-black text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-slate-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-70 mt-auto"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Record Transaction</span>}
        </motion.button>
      </form>
    </motion.div>
  );
};

const InputGroup = ({ label, icon, children, badge }) => (
  <div className="relative group">
    <div className="flex items-center justify-between mb-2">
        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">{label}</label>
        {badge}
    </div>
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
        {icon}
      </div>
      {children}
    </div>
  </div>
);

export default ExpenseForm;
