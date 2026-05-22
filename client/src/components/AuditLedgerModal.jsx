import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Filter, ArrowUpRight, ArrowDownLeft, FileText, Download, Calendar, Trash2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import Tooltip from './Tooltip';

const AuditLedgerModal = ({ isOpen, onClose, expenses, currency, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);

  const categories = ['All', ...new Set(expenses.map(e => e.category))];

  const filteredExpenses = expenses.filter(e => {
    const matchesSearch = (e.notes || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (e.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || e.category === filterCategory;
    
    const expDate = new Date(e.date);
    const today = new Date();
    let matchesDate = true;
    if (dateFilter === 'Today') {
        matchesDate = expDate.toDateString() === today.toDateString();
    } else if (dateFilter === 'This Week') {
        const lastWeek = new Date();
        lastWeek.setDate(today.getDate() - 7);
        matchesDate = expDate >= lastWeek;
    } else if (dateFilter === 'This Month') {
        matchesDate = expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear();
    }

    return matchesSearch && matchesCategory && matchesDate;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
        await axios.delete(`http://localhost:5005/api/expenses/${id}`);
        onDelete();
    } catch (err) {
        console.error("Error deleting transaction:", err);
    } finally {
        setDeletingId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
          />
          <motion.div 
            initial={{ scale: 0.99, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.99, opacity: 0, y: 15 }}
            className="relative w-full max-w-5xl h-[85vh] bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-10 flex-shrink-0">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                  Transaction Ledger
                </h2>
                <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mt-2 opacity-70">Sequence of historical fiscal interactions.</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                <X size={22} />
              </button>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 mb-10 flex-shrink-0">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={15} />
                <input 
                  type="text"
                  placeholder="Filter by context or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3 pl-11 pr-4 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all placeholder:opacity-50"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="relative min-w-[140px]">
                   <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={13} />
                   <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3 pl-10 pr-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-secondary)] focus:border-[var(--accent-primary)] outline-none cursor-pointer appearance-none"
                   >
                     {categories.map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
                <div className="relative min-w-[140px]">
                   <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" size={13} />
                   <select 
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3 pl-10 pr-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-secondary)] focus:border-[var(--accent-primary)] outline-none cursor-pointer appearance-none"
                   >
                     <option value="All">All Intervals</option>
                     <option value="Today">Current Date</option>
                     <option value="This Week">Rolling Week</option>
                     <option value="This Month">Active Month</option>
                   </select>
                </div>
                <button className="px-6 py-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-all flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.15em]">
                  <Download size={14} /> Export
                </button>
              </div>
            </div>

            {/* Ledger Table */}
            <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-2 custom-scrollbar">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((exp, idx) => (
                  <motion.div 
                    key={exp._id || idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.015 }}
                    className="flex items-center justify-between p-5 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] hover:border-[var(--accent-primary)]/30 hover:shadow-sm transition-all group relative overflow-hidden"
                  >
                    {deletingId === exp._id && (
                        <div className="absolute inset-0 bg-[var(--bg-card)]/90 z-10 flex items-center justify-center gap-4">
                            <div className="w-5 h-5 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-primary)]">Purging Transaction...</span>
                        </div>
                    )}
                    <div className="flex items-center gap-5">
                      <div className={`p-2.5 rounded-lg border transition-all ${exp.type === 'income' ? 'border-emerald-500/10 text-emerald-500 bg-emerald-500/5' : 'border-[var(--border-color)] text-[var(--text-tertiary)] bg-[var(--bg-primary)] group-hover:border-[var(--accent-primary)] group-hover:text-[var(--accent-primary)]'}`}>
                        {exp.type === 'income' ? <ArrowDownLeft size={20} strokeWidth={1.5} /> : <ArrowUpRight size={20} strokeWidth={1.5} />}
                      </div>
                      <div>
                        <p className="text-base font-semibold text-[var(--text-primary)] tracking-tight mb-1">{exp.notes || exp.category}</p>
                        <div className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-tertiary)]">
                           <span className="opacity-60">{new Date(exp.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                           <span className="opacity-30">•</span>
                           <span className="text-[var(--accent-primary)] opacity-80">{exp.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="text-right">
                           <p className={`text-lg font-semibold ${exp.type === 'income' ? 'text-emerald-500' : 'text-[var(--text-primary)]'} tracking-tight`}>
                             {exp.type === 'income' ? '+' : '-'}{currency}{Math.abs(exp.amount).toLocaleString()}
                           </p>
                           <p className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-tertiary)] opacity-50">Settled</p>
                        </div>
                        <button 
                            onClick={() => handleDelete(exp._id)}
                            className="p-2.5 rounded-full text-[var(--text-tertiary)] hover:text-[var(--accent-red)] hover:bg-[var(--accent-red)]/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 border border-[var(--border-color)] border-dashed rounded-lg">
                   <AlertCircle size={32} className="text-[var(--text-tertiary)] opacity-30 mb-4" />
                   <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)]">No entry history</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuditLedgerModal;
