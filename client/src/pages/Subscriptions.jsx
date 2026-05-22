import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Plus, Zap, Trash2, X, Save, CreditCard, Command, Activity } from 'lucide-react';

const Subscriptions = () => {
  const [subs, setSubs] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newSub, setNewSub] = useState({ name: '', amount: '', billingDay: 1, category: 'Entertainment' });
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '$');

  useEffect(() => {
    fetchSubs();
  }, []);

  const fetchSubs = async () => {
    try {
      const res = await axios.get('http://localhost:5005/api/expenses/subscriptions');
      setSubs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSub = async () => {
    try {
      await axios.post('http://localhost:5005/api/expenses/subscriptions', newSub);
      setIsAdding(false);
      setNewSub({ name: '', amount: '', billingDay: 1, category: 'Entertainment' });
      fetchSubs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSub = async (id) => {
    if (window.confirm('Are you sure you want to cancel this subscription?')) {
        try {
            await axios.delete(`http://localhost:5005/api/expenses/subscriptions/${id}`);
            fetchSubs();
        } catch (err) {
            console.error(err);
        }
    }
  };

  const totalMonthlyCost = subs.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  return (
    <div className="space-y-12 pb-24 pt-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-4">
        <div>
          <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Obligations</h1>
          <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mt-3 opacity-60">
            Total recurring bandwidth: <span className="text-[var(--accent-primary)] font-bold">{currency}{totalMonthlyCost.toLocaleString()}</span> / Month.
          </p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-3.5 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center gap-3 shadow-xl"
        >
          <Plus size={16} strokeWidth={2.5} /> NEW OBLIGATION
        </button>
      </header>

      {subs.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="editorial-card border-dashed p-24 flex flex-col items-center text-center space-y-8"
        >
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">No Recurring Sequences</h2>
            <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] max-w-sm opacity-60">
              Initiate the monitoring sequence for periodic capital commitments.
            </p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="px-10 py-4 border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[var(--bg-primary)] transition-all shadow-sm"
          >
            Register First Commitment
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {subs.map((sub) => (
            <motion.div 
              key={sub._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="editorial-card p-10 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start mb-10">
                  <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--accent-primary)] rounded-xl transition-all">
                    <CreditCard size={22} strokeWidth={1.5} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] text-[var(--text-tertiary)] tracking-[0.15em] uppercase border border-[var(--border-color)] opacity-70">
                        {sub.category}
                    </span>
                    <button 
                      onClick={() => handleDeleteSub(sub._id)}
                      className="p-2 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="mb-10 space-y-2">
                  <h3 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">{sub.name}</h3>
                  <p className="text-4xl font-semibold text-[var(--text-primary)] tracking-tight">
                    {currency}{sub.amount.toLocaleString()}
                    <span className="text-[10px] text-[var(--text-tertiary)] font-bold tracking-[0.2em] uppercase ml-3 opacity-40">/ Period</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center pt-8 border-t border-[var(--border-color)]/50">
                <span className="flex items-center gap-2 text-[var(--text-tertiary)] font-bold text-[10px] uppercase tracking-[0.15em] opacity-60">
                  <Calendar size={14} /> Day {sub.billingDay}
                </span>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border shadow-sm ${sub.status === 'active' ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/10' : 'bg-[var(--bg-primary)] text-[var(--text-tertiary)] border-[var(--border-color)]'}`}>
                  {sub.status || 'Active'}
                </span>
              </div>
            </motion.div>
          ))}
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
              <div className="flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">New Obligation</h2>
                <button onClick={() => setIsAdding(false)} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-10 relative z-10 text-left">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Service Identity</label>
                  <input 
                    type="text" value={newSub.name} onChange={e => setNewSub({...newSub, name: e.target.value})}
                    placeholder="e.g. Adobe Creative Cloud"
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all placeholder:opacity-30"
                  />
                </div>
                <div className="grid grid-cols-2 gap-10">
                    <div className="space-y-3">
                        <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Periodic Value</label>
                        <div className="relative">
                          <input 
                              type="number" value={newSub.amount} onChange={e => setNewSub({...newSub, amount: e.target.value})}
                              className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-4xl font-semibold text-[var(--text-primary)] outline-none transition-all tracking-tight"
                              placeholder="0.00"
                          />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Billing Cycle</label>
                        <input 
                            type="number" min="1" max="31" value={newSub.billingDay} onChange={e => setNewSub({...newSub, billingDay: Number(e.target.value)})}
                            className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-4xl font-semibold text-[var(--text-primary)] outline-none transition-all tracking-tight"
                            placeholder="1"
                        />
                    </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Service Sector</label>
                  <select 
                    value={newSub.category} onChange={e => setNewSub({...newSub, category: e.target.value})}
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-base font-semibold text-[var(--text-primary)] outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option className="bg-[var(--bg-card)]">Entertainment</option>
                    <option className="bg-[var(--bg-card)]">Utilities</option>
                    <option className="bg-[var(--bg-card)]">SaaS</option>
                    <option className="bg-[var(--bg-card)]">Fitness</option>
                    <option className="bg-[var(--bg-card)]">Productivity</option>
                  </select>
                </div>
                
                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddSub}
                    className="flex-[2] py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-2xl"
                  >
                    Establish Sequence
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

export default Subscriptions;
