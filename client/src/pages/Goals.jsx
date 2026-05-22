import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Plus, TrendingUp, CheckCircle2, Clock, Trash2, X, Save, Command, Activity } from 'lucide-react';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isContributing, setIsContributing] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [contribution, setContribution] = useState('');
  const [newGoal, setNewGoal] = useState({ title: '', targetAmount: '', category: 'Savings', deadline: '' });
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '$');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await axios.get('http://localhost:5005/api/expenses/goals');
      setGoals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddGoal = async () => {
    try {
      await axios.post('http://localhost:5005/api/expenses/goals', newGoal);
      setIsAdding(false);
      setNewGoal({ title: '', targetAmount: '', category: 'Savings', deadline: '' });
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProgress = async () => {
    try {
      const updatedAmount = Number(selectedGoal.currentAmount) + Number(contribution);
      await axios.put(`http://localhost:5005/api/expenses/goals/${selectedGoal._id}`, { currentAmount: updatedAmount });
      setIsContributing(false);
      setContribution('');
      fetchGoals();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGoal = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
        try {
            await axios.delete(`http://localhost:5005/api/expenses/goals/${id}`);
            fetchGoals();
        } catch (err) {
            console.error(err);
        }
    }
  };

  return (
    <div className="space-y-12 pb-24 pt-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-4">
        <div>
          <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Milestones</h1>
          <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mt-3 opacity-60">
            Strategic accumulation of capital for long-term objectives.
          </p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-3.5 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center gap-3 shadow-xl"
        >
          <Plus size={16} strokeWidth={2.5} /> NEW OBJECTIVE
        </button>
      </header>

      {goals.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="editorial-card border-dashed p-24 flex flex-col items-center text-center space-y-8"
        >
           <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">No Active Milestones</h2>
            <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] max-w-sm opacity-60">
              Initiate the tracking sequence for your first capital objective.
            </p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="px-10 py-4 border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[var(--bg-primary)] transition-all shadow-sm"
          >
            Create First Milestone
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {goals.map(goal => {
            const percent = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            return (
              <motion.div 
                key={goal._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="editorial-card p-10 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex gap-3">
                      <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--accent-primary)] rounded-xl transition-all">
                        <Target size={22} strokeWidth={1.5} />
                      </div>
                      <button 
                          onClick={() => { setSelectedGoal(goal); setIsContributing(true); }}
                          className="p-3 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl hover:opacity-90 transition-all shadow-xl"
                      >
                          <Plus size={22} strokeWidth={2.5} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[var(--text-tertiary)] bg-[var(--bg-primary)] px-3 py-1.5 rounded-lg uppercase tracking-[0.15em] border border-[var(--border-color)] opacity-70">
                          {goal.category}
                      </span>
                      <button 
                          onClick={() => handleDeleteGoal(goal._id)}
                          className="p-2 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-all opacity-0 group-hover:opacity-100"
                      >
                          <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <h3 className="text-[22px] font-semibold text-[var(--text-primary)] tracking-tight mb-2">{goal.title}</h3>
                  <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] mb-10 flex items-center gap-2 opacity-50">
                    <Clock size={12} /> Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Continuous'}
                  </p>
                  
                  <div className="space-y-5 pt-4 border-t border-[var(--border-color)]/50">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] opacity-40">Progress</p>
                        <p className="text-3xl font-semibold text-[var(--text-primary)] tracking-tight">{currency}{goal.currentAmount.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] opacity-40">Target</p>
                         <p className="text-sm font-semibold text-[var(--text-primary)]">{currency}{goal.targetAmount.toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="w-full bg-[var(--bg-primary)] rounded-full h-1.5 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full bg-[var(--accent-primary)] rounded-full shadow-[0_0_12px_var(--accent-primary)]/20`}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-[10px] font-bold text-[var(--accent-primary)] uppercase tracking-[0.2em]">{percent.toFixed(0)}% Complete</span>
                      {percent >= 100 && <CheckCircle2 size={16} className="text-emerald-500" strokeWidth={2.5} />}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div 
              initial={{ scale: 0.99, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.99, opacity: 0, y: 15 }}
              className="relative w-full max-w-lg bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6 hover:shadow-inner transition-all">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">Initialize Objective</h2>
                <button onClick={() => setIsAdding(false)} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Objective Identity</label>
                  <input 
                    type="text" value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                    placeholder="e.g. Sovereign Wealth Fund"
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all placeholder:opacity-30"
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Valuation Threshold</label>
                  <div className="relative">
                    <input 
                      type="number" value={newGoal.targetAmount} onChange={e => setNewGoal({...newGoal, targetAmount: e.target.value})}
                      className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-5xl font-semibold text-[var(--text-primary)] outline-none transition-all tracking-tight"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Asset Sector</label>
                    <select 
                      value={newGoal.category} onChange={e => setNewGoal({...newGoal, category: e.target.value})}
                      className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-base font-semibold text-[var(--text-primary)] outline-none transition-all appearance-none cursor-pointer"
                    >
                      <option className="bg-[var(--bg-card)]">Savings</option>
                      <option className="bg-[var(--bg-card)]">Investment</option>
                      <option className="bg-[var(--bg-card)]">Emergency Fund</option>
                      <option className="bg-[var(--bg-card)]">Purchase</option>
                      <option className="bg-[var(--bg-card)]">Travel</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Maturity Date</label>
                    <input 
                      type="date" value={newGoal.deadline} onChange={e => setNewGoal({...newGoal, deadline: e.target.value})}
                      className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-base font-semibold text-[var(--text-primary)] outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddGoal}
                    className="flex-[2] py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-2xl"
                  >
                    Establish Milestone
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isContributing && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsContributing(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div 
              initial={{ scale: 0.99, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.99, opacity: 0, y: 15 }}
              className="relative w-full max-w-md bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden"
            >
              <div className="flex justify-between items-start mb-10 border-b border-[var(--border-color)] pb-6">
                <div>
                   <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">Capital Injection</h2>
                   <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mt-2 opacity-60">Allocating to {selectedGoal?.title}</p>
                </div>
                <button onClick={() => setIsContributing(false)} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-10 text-center">
                <div className="p-10 bg-[var(--bg-primary)] rounded-2xl border border-[var(--border-color)] shadow-inner">
                   <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.2em] mb-6 opacity-60">Injection Amount</p>
                   <div className="flex items-center justify-center gap-2">
                      <input 
                        type="number" value={contribution} onChange={e => setContribution(e.target.value)}
                        placeholder="0.00" autoFocus
                        className="bg-transparent text-6xl font-semibold text-[var(--text-primary)] outline-none tracking-tight text-center w-full"
                      />
                   </div>
                </div>
                
                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => setIsContributing(false)}
                    className="flex-1 py-4 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handleUpdateProgress}
                    className="flex-[2] py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-2xl"
                  >
                    Authorize Allocation
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Goals;
