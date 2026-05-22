import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter, Calendar, Tag, Trash2, ArrowUpDown, Command, Activity, Hash, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const Transactions = () => {
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '$');

  const [categories, setCategories] = useState(['All', 'Food', 'Transport', 'Shopping', 'Bills', 'Others', 'Health', 'Entertainment', 'Subscription', 'Travel']);

  useEffect(() => {
    fetchExpenses();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const today = new Date();
      const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      const res = await axios.get(`http://localhost:5005/api/expenses/budget/${currentMonth}`);
      if (res.data && res.data.categoryLimits) {
        setCategories(['All', ...Object.keys(res.data.categoryLimits)]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    filterAndSort();
  }, [expenses, searchTerm, selectedCategory, sortOrder]);

  const fetchExpenses = async () => {
    try {
      const res = await axios.get('http://localhost:5005/api/expenses');
      setExpenses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filterAndSort = () => {
    let result = [...expenses];
    if (searchTerm) {
      result = result.filter(e => 
        (e.notes && e.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        e.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.location && e.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (selectedCategory !== 'All') {
      result = result.filter(e => e.category === selectedCategory);
    }
    result.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
    setFilteredExpenses(result);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Purge this record from the historical audit?')) {
      try {
        await axios.delete(`http://localhost:5005/api/expenses/${id}`);
        fetchExpenses();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-12 pb-24 pt-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-4">
        <div>
          <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Ledger</h1>
          <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mt-3 opacity-60">
            Historical analysis and management of transaction sequences.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-[var(--bg-card)] border border-[var(--border-color)] px-5 py-2.5 rounded-xl shadow-sm transition-all hover:border-[var(--accent-primary)]/50">
          <Activity size={14} strokeWidth={2.5} className="text-[var(--accent-primary)]" />
          <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em]">{filteredExpenses.length} ENTRIES ARCHIVED</span>
        </div>
      </header>

      {/* Filters Bar */}
      <div className="bento-card p-8 flex flex-col md:flex-row gap-8 items-center">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] opacity-30 group-focus-within:opacity-100 group-focus-within:text-[var(--accent-primary)] transition-all" size={18} />
          <input 
            type="text"
            placeholder="Search record by identity, category, or note..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl py-3.5 pl-14 pr-8 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all placeholder:opacity-30"
          />
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative group">
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-8 py-3.5 text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] focus:border-[var(--accent-primary)] outline-none transition-all cursor-pointer appearance-none min-w-[160px]"
            >
              {categories.map(c => <option key={c} value={c} className="bg-[var(--bg-card)]">{c}</option>)}
            </select>
          </div>

          <button 
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-4 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-8 py-3.5 text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] hover:border-[var(--accent-primary)] transition-all shadow-sm"
          >
            <ArrowUpDown size={16} strokeWidth={2.5} />
            <span>{sortOrder === 'desc' ? 'DESC' : 'ASC'}</span>
          </button>
        </div>
      </div>

      {/* Audit Ledger List */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-primary)] border-b border-[var(--border-color)]">
                <th className="px-8 py-6 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-40">Date</th>
                <th className="px-8 py-6 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-40">Sector</th>
                <th className="px-8 py-6 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-40">Context</th>
                <th className="px-8 py-6 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-40 text-right">Volume</th>
                <th className="px-8 py-6 text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] opacity-40 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]/30">
              <AnimatePresence>
                {filteredExpenses.map((exp) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={exp._id} 
                    className="hover:bg-[var(--bg-primary)] transition-all group"
                  >
                    <td className="px-8 py-7">
                      <div className="flex items-center gap-4">
                         <Calendar size={16} strokeWidth={1.5} className="text-[var(--accent-primary)] opacity-40" />
                         <span className="text-[13px] font-semibold text-[var(--text-primary)] tracking-tight">
                           {format(new Date(exp.date), 'dd MMM yyyy')}
                         </span>
                      </div>
                    </td>
                    <td className="px-8 py-7">
                      <span className="px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-[0.1em] border border-[var(--border-color)] text-[var(--text-tertiary)] bg-[var(--bg-primary)] group-hover:border-[var(--accent-primary)]/30 transition-all">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-8 py-7">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-semibold text-[var(--text-primary)] tracking-tight">{exp.location || 'Direct Capital'}</span>
                        <span className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.1em] italic opacity-30 group-hover:opacity-60 transition-opacity max-w-xs truncate mt-1">
                          {exp.notes || 'No description added.'}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-7 text-right">
                       <span className="text-lg font-semibold text-[var(--text-primary)] tracking-tighter font-mono">
                         {currency}{exp.amount.toLocaleString()}
                       </span>
                    </td>
                    <td className="px-8 py-7 text-right">
                      <button 
                        onClick={() => handleDelete(exp._id)}
                        className="p-3 rounded-xl border border-[var(--border-color)] text-[var(--text-tertiary)] hover:text-[var(--accent-red)] hover:border-[var(--accent-red)] transition-all opacity-0 group-hover:opacity-100 bg-[var(--bg-primary)] shadow-sm"
                      >
                        <Trash2 size={16} strokeWidth={2} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filteredExpenses.length === 0 && (
            <div className="p-32 text-center flex flex-col items-center gap-8">
               <div className="p-8 border border-[var(--border-color)] rounded-2xl text-[var(--text-tertiary)] opacity-10">
                 <AlertTriangle size={48} strokeWidth={1} />
               </div>
               <div className="space-y-3">
                <p className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">Zero Results</p>
                <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] opacity-40">No identified records matching current parameters.</p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
