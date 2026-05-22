import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, DollarSign, Tag, Calendar, Receipt } from 'lucide-react';
import axios from 'axios';

const QuickAddModal = ({ isOpen, onClose, onRefresh, initialData, categories = [] }) => {
  const getLocalDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Food',
    date: getLocalDate()
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const displayCategories = React.useMemo(() => 
    categories.length > 0 ? categories : ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Others'],
    [categories]
  );

  useEffect(() => {
    if (isOpen) {
      setFormData({
        description: initialData?.description || '',
        amount: initialData?.amount || '',
        category: initialData?.category || displayCategories[0],
        date: getLocalDate()
      });
      setSuccess(false);
      setError(null);
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await axios.post('http://localhost:5005/api/expenses', {
        amount: Number(formData.amount),
        category: formData.category,
        date: formData.date,
        notes: formData.description
      });
      setSuccess(true);
      setTimeout(() => {
        onRefresh();
        onClose();
        setFormData({ description: '', amount: '', category: 'Food', date: getLocalDate() });
      }, 1500);
    } catch (err) {
      console.error("Error adding expense:", err);
      setError("Failed to sync record. Please check connectivity.");
    } finally {
      setLoading(false);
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
            className="relative w-full max-w-md bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                Record Transaction
              </h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence>
                {success && (
                  <motion.div 
                    initial={{ scale: 0.98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="p-8 bg-[var(--bg-primary)] border border-emerald-500/10 rounded-xl flex flex-col items-center justify-center text-center gap-4 mb-8"
                  >
                    <div className="p-3 bg-emerald-500/5 rounded-full border border-emerald-500/10">
                       <Plus size={32} className="text-emerald-500" />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-600">Entry Authenticated</p>
                  </motion.div>
                )}
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-[var(--bg-primary)] border border-[var(--accent-red)]/10 rounded-lg flex items-center gap-3 mb-8"
                  >
                    <Receipt size={16} className="text-[var(--accent-red)]" />
                    <p className="text-[11px] font-bold text-[var(--accent-red)] uppercase tracking-tight">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {!success && (
                <div className="space-y-8">
                  <div>
                    <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mb-3 block">Descriptor</label>
                    <div className="relative">
                      <Receipt className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] opacity-60" size={16} strokeWidth={1.5} />
                      <input 
                        type="text" required disabled={loading}
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        placeholder="Establishment or Service..."
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3.5 pl-11 pr-4 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all placeholder:opacity-40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mb-3 block">Valuation</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] font-bold text-[10px] uppercase opacity-60">Amt</span>
                        <input 
                          type="number" required disabled={loading}
                          value={formData.amount}
                          onChange={e => setFormData({...formData, amount: e.target.value})}
                          placeholder="0.00"
                          className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3.5 pl-12 pr-4 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all placeholder:opacity-40"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mb-3 block">Classification</label>
                      <div className="relative">
                        <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] opacity-60" size={16} strokeWidth={1.5} />
                        <select 
                          value={formData.category} disabled={loading}
                          onChange={e => setFormData({...formData, category: e.target.value})}
                          className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3.5 pl-11 pr-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-secondary)] focus:border-[var(--accent-primary)] outline-none cursor-pointer appearance-none"
                        >
                          {displayCategories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mb-3 block">Effective Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] opacity-60" size={16} strokeWidth={1.5} />
                      <input 
                        type="date" disabled={loading}
                        value={formData.date}
                        onChange={e => setFormData({...formData, date: e.target.value})}
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg py-3.5 pl-11 pr-4 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" disabled={loading}
                    className="w-full mt-6 flex items-center justify-center gap-3 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-lg text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-lg"
                  >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-[var(--bg-primary)] border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <>Commit Record</>
                    )}
                  </button>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickAddModal;
