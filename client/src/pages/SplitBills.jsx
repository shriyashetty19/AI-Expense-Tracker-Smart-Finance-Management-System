import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Trash2, X, Save, UserPlus, CheckCircle, Clock, Command, Activity } from 'lucide-react';

const SplitBills = () => {
  const [splits, setSplits] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newSplit, setNewSplit] = useState({ title: '', totalAmount: '', participants: [{ name: '', amountToPay: 0, hasPaid: false }] });
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '$');

  useEffect(() => {
    fetchSplits();
  }, []);

  const fetchSplits = async () => {
    try {
      const res = await axios.get('http://localhost:5005/api/expenses/group-splits');
      setSplits(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddParticipant = () => {
    setNewSplit({ ...newSplit, participants: [...newSplit.participants, { name: '', amountToPay: 0, hasPaid: false }] });
  };

  const handleParticipantChange = (index, field, value) => {
    const updatedParticipants = [...newSplit.participants];
    updatedParticipants[index][field] = value;
    setNewSplit({ ...newSplit, participants: updatedParticipants });
  };

  const handleAddSplit = async () => {
    try {
      await axios.post('http://localhost:5005/api/expenses/group-splits', newSplit);
      setIsAdding(false);
      setNewSplit({ title: '', totalAmount: '', participants: [{ name: '', amountToPay: 0, hasPaid: false }] });
      fetchSplits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePaid = async (splitId, participantName, currentStatus) => {
    try {
      await axios.put(`http://localhost:5005/api/expenses/group-splits/${splitId}/participant/${participantName}`, { hasPaid: !currentStatus });
      fetchSplits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSplit = async (id) => {
    if (window.confirm('Are you sure you want to delete this split bill?')) {
        try {
            await axios.delete(`http://localhost:5005/api/expenses/group-splits/${id}`);
            fetchSplits();
        } catch (err) {
            console.error(err);
        }
    }
  };

  const autoSplit = () => {
    const amount = Number(newSplit.totalAmount);
    if (!amount) return;
    const splitAmount = (amount / newSplit.participants.length).toFixed(2);
    const updatedParticipants = newSplit.participants.map(p => ({ ...p, amountToPay: Number(splitAmount) }));
    setNewSplit({ ...newSplit, participants: updatedParticipants });
  };

  return (
    <div className="space-y-12 pb-24 pt-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-4">
        <div>
          <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Allocations</h1>
          <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mt-3 opacity-60">
            Shared capital distribution and collective settlement management.
          </p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-8 py-3.5 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center gap-3 shadow-xl"
        >
          <Plus size={16} strokeWidth={2.5} /> NEW ALLOCATION
        </button>
      </header>

      {splits.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="editorial-card border-dashed p-24 flex flex-col items-center text-center space-y-8"
        >
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">Zero Active Sequences</h2>
            <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] max-w-sm opacity-60">
              Initiate the shared capital sequence for collective tracking.
            </p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="px-10 py-4 border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[var(--bg-primary)] transition-all shadow-sm"
          >
            Create First Allocation
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {splits.map((split) => (
            <motion.div 
              key={split._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="editorial-card p-10 flex flex-col justify-between group"
            >
              <div className="flex justify-between items-start mb-10">
                <div className="flex gap-3">
                  <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--accent-primary)] rounded-xl transition-all">
                      <Users size={22} strokeWidth={1.5} />
                  </div>
                  <button 
                      onClick={() => handleDeleteSplit(split._id)}
                      className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-tertiary)] hover:text-[var(--accent-red)] hover:border-[var(--accent-red)] transition-all opacity-0 group-hover:opacity-100 rounded-xl"
                  >
                      <Trash2 size={18} />
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] mb-2 opacity-40">Context Total</p>
                  <p className="text-4xl font-semibold text-[var(--text-primary)] tracking-tight leading-none">{currency}{split.totalAmount.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="space-y-8">
                <h3 className="text-[22px] font-semibold text-[var(--text-primary)] tracking-tight truncate border-b border-[var(--border-color)]/50 pb-5">{split.title}</h3>
                <div className="space-y-4">
                  {split.participants.map((p, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => handleTogglePaid(split._id, p.name, p.hasPaid)}
                      className="flex justify-between items-center p-4 rounded-xl bg-[var(--bg-primary)] border border-transparent hover:border-[var(--accent-primary)]/30 cursor-pointer transition-all group/item shadow-inner"
                    >
                      <div className="flex items-center gap-3">
                          <div className={`p-1 rounded-full transition-colors ${p.hasPaid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-[var(--border-color)] text-[var(--text-tertiary)]'}`}>
                              {p.hasPaid ? <CheckCircle size={14} strokeWidth={2.5} /> : <Clock size={14} strokeWidth={2.5} />}
                          </div>
                          <span className={`text-[11px] font-bold uppercase tracking-[0.1em] ${p.hasPaid ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] opacity-60'}`}>
                              {p.name}
                          </span>
                      </div>
                      <span className={`font-semibold text-sm tracking-tight ${p.hasPaid ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] opacity-50'}`}>{currency}{p.amountToPay.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-[var(--border-color)]/50 flex justify-between items-center">
                <span className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.2em] opacity-40">
                  {split.participants.filter(p => !p.hasPaid).length} Pending Settlements
                </span>
                <div className="flex -space-x-2">
                    {split.participants.map((_, i) => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-[var(--bg-card)] bg-[var(--bg-primary)] flex items-center justify-center">
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-[var(--border-color)] to-[var(--bg-primary)]" />
                        </div>
                    ))}
                </div>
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
              <div className="flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6 relative z-10">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">New Allocation</h2>
                <button onClick={() => setIsAdding(false)} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-10 relative z-10">
                <div className="space-y-3 text-left">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Objective Context</label>
                  <input 
                    type="text" value={newSplit.title} onChange={e => setNewSplit({...newSplit, title: e.target.value})}
                    placeholder="e.g. Executive Dinner Split"
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all placeholder:opacity-30"
                  />
                </div>
                <div className="space-y-3 text-left">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Quantitative Total</label>
                  <div className="flex gap-6 items-end">
                    <div className="relative flex-1">
                      <input 
                          type="number" value={newSplit.totalAmount} onChange={e => setNewSplit({...newSplit, totalAmount: e.target.value})}
                          className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-5xl font-semibold text-[var(--text-primary)] outline-none transition-all tracking-tight"
                          placeholder="0.00"
                      />
                    </div>
                    <button 
                        onClick={autoSplit}
                        className="px-6 py-3 bg-[var(--bg-primary)] text-[var(--text-primary)] text-[11px] font-bold rounded-xl hover:bg-[var(--border-color)] transition-all uppercase tracking-[0.15em] border border-[var(--border-color)] shadow-sm"
                    >
                        Auto-Divide
                    </button>
                  </div>
                </div>

                <div className="space-y-5 max-h-72 overflow-y-auto pr-2 custom-scrollbar text-left scroll-smooth">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-60">Participant Nodes</label>
                  {newSplit.participants.map((p, i) => (
                    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={i} className="flex gap-4">
                        <input 
                            type="text" placeholder="Identity" value={p.name}
                            onChange={e => handleParticipantChange(i, 'name', e.target.value)}
                            className="w-2/3 bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] outline-none transition-all rounded-xl"
                        />
                        <div className="relative w-1/3">
                          <input 
                              type="number" placeholder="Amt" value={p.amountToPay}
                              onChange={e => handleParticipantChange(i, 'amountToPay', Number(e.target.value))}
                              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] outline-none transition-all rounded-xl"
                          />
                        </div>
                    </motion.div>
                  ))}
                  <button 
                    onClick={handleAddParticipant}
                    className="flex items-center gap-2 text-[10px] font-bold text-[var(--accent-primary)] hover:opacity-70 py-3 uppercase tracking-[0.2em] transition-all"
                  >
                    <UserPlus size={16} strokeWidth={2.5} /> ADD PARTICIPANT
                  </button>
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddSplit}
                    className="flex-[2] py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-2xl"
                  >
                    Establish Allocation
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

export default SplitBills;
