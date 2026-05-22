import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Camera, Mic, MicOff, Sparkles, MapPin, Save, X, Activity, Command } from 'lucide-react';

const AddExpense = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    date: new Date().toISOString().substring(0, 10),
    notes: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [scannedData, setScannedData] = useState({ amount: '', notes: '', category: 'Food' });

  const [categories, setCategories] = useState(['Food', 'Transport', 'Shopping', 'Bills', 'Others', 'Health', 'Entertainment', 'Subscription', 'Travel']);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const today = new Date();
        const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
        const res = await axios.get(`http://localhost:5005/api/expenses/budget/${currentMonth}`);
        if (res.data && res.data.categoryLimits) {
          const fetchedCats = Object.keys(res.data.categoryLimits);
          if (fetchedCats.length > 0) {
            setCategories(fetchedCats);
            setFormData(prev => ({ ...prev, category: fetchedCats[0] }));
            setScannedData(prev => ({ ...prev, category: fetchedCats[0] }));
          }
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      const amountMatch = transcript.match(/\d+/);
      if (amountMatch) {
        setFormData(prev => ({ 
            ...prev, 
            amount: amountMatch[0], 
            notes: transcript.replace(amountMatch[0], '').replace('add', '').replace('for', '').trim() 
        }));
      }
    };
    recognition.start();
  };

  const handleReceipt = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    setTimeout(() => {
        const mockAmount = Math.floor(Math.random() * 1000) + 250;
        setScannedData({ 
            amount: mockAmount, 
            notes: `Auto-captured from ${file.name}`,
            category: 'Shopping' 
        });
        setScanning(false);
        setShowScanModal(true);
    }, 2000);
  };

  const applyScan = () => {
    setFormData(prev => ({ ...prev, ...scannedData }));
    setShowScanModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:5005/api/expenses', {
        ...formData,
        amount: Number(formData.amount)
      });
      navigate('/');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="max-w-4xl mx-auto pb-24 pt-12">
      <div className="mb-20 text-center space-y-4">
        <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Allocation</h1>
        <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] max-w-lg mx-auto opacity-60">
          Document capital sequence within organizational constraints.
        </p>
      </div>
      
      <motion.div 
        className="editorial-card p-12 md:p-20 relative overflow-hidden"
      >
        <form onSubmit={handleSubmit} className="relative z-10 space-y-12">
          
          <div className="space-y-4 text-center">
            <label className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-40">Valuation Volume</label>
            <div className="relative group mx-auto max-w-md">
              <input 
                type="number"
                min="0.01" step="0.01" required
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
                className="w-full bg-transparent border-none text-8xl font-semibold text-[var(--text-primary)] placeholder:opacity-10 outline-none tracking-tighter text-center"
                placeholder="0.00"
                autoFocus
              />
            </div>
          </div>

          {/* Quick Capture Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
              <button 
                  type="button"
                  onClick={handleVoice}
                  className={`group flex items-center justify-between p-8 rounded-2xl border transition-all shadow-sm ${isListening ? 'bg-red-500/5 border-red-500 text-red-500 animate-pulse ring-4 ring-red-500/5' : 'bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50'}`}
              >
                  <div className="flex flex-col items-start gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40">Aural Logic</span>
                      <span className="text-[14px] font-semibold tracking-tight">{isListening ? 'Processing Audio...' : 'Voice Acquisition'}</span>
                  </div>
                  <Mic size={24} strokeWidth={1.5} className={isListening ? 'text-red-500' : 'text-[var(--text-tertiary)] opacity-60'} />
              </button>
              
              <label className="group flex items-center justify-between p-8 rounded-2xl border bg-[var(--bg-primary)] border-[var(--border-color)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/50 transition-all cursor-pointer shadow-sm">
                  <input type="file" className="hidden" accept="image/*" onChange={handleReceipt} />
                  <div className="flex flex-col items-start gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40">Optical Scan</span>
                      <span className="text-[14px] font-semibold tracking-tight">{scanning ? 'Processing Scan...' : 'Receipt Capture'}</span>
                  </div>
                  {scanning ? <div className="animate-spin rounded-full h-6 w-6 border-2 border-[var(--accent-primary)] border-t-transparent" /> : <Camera size={24} strokeWidth={1.5} className="text-[var(--text-tertiary)] opacity-60" />}
              </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-4 text-left">
                <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-40">Counterparty</label>
                <input 
                    type="text"
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                    placeholder="Establishment Identity..."
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all placeholder:opacity-20"
                />
            </div>
            <div className="space-y-4 text-left">
              <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-40">Sequence Sector</label>
              <div className="relative">
                <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-4 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all appearance-none cursor-pointer"
                >
                    {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-[var(--bg-card)]">{cat}</option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
             <div className="md:col-span-4 space-y-4 text-left">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-40">Effective Timestamp</label>
                  <input 
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all shadow-inner"
                  />
             </div>
             <div className="md:col-span-8 space-y-4 text-left">
                <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] block opacity-40">Metadata Annotation</label>
                <input 
                  type="text"
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none transition-all shadow-inner"
                  placeholder="Additional contextual markers..."
                />
             </div>
          </div>

          <div className="pt-12">
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-2xl text-[12px] font-bold uppercase tracking-[0.3em] hover:opacity-90 transition-all shadow-2xl flex items-center justify-center gap-4"
            >
              {loading ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-[var(--bg-primary)] border-t-transparent rounded-full" />
                  Synchronizing Sequence...
                </>
              ) : (
                <>Commit To Ledger</>
              )}
            </button>
          </div>
        </form>
      </motion.div>

      {/* Optical Audit Interface */}
      <AnimatePresence>
        {showScanModal && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowScanModal(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div 
              initial={{ scale: 0.99, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.99, opacity: 0, y: 15 }}
              className="relative w-full max-w-lg bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)] shadow-2xl p-12 overflow-hidden"
            >
              <div className="flex justify-between items-start mb-10 border-b border-[var(--border-color)] pb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">Optical Audit</h2>
                    <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mt-2 opacity-40">High-fidelity analysis extracted.</p>
                </div>
                <button onClick={() => setShowScanModal(false)} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-10">
                <div className="p-10 bg-[var(--bg-primary)] rounded-2xl border border-[var(--border-color)] shadow-inner text-center">
                   <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.2em] mb-6 opacity-40">Extracted Valuation</p>
                   <div className="flex items-center justify-center gap-2">
                      <input 
                        type="number"
                        value={scannedData.amount}
                        onChange={e => setScannedData({...scannedData, amount: e.target.value})}
                        className="bg-transparent text-6xl font-semibold text-[var(--text-primary)] outline-none tracking-tighter w-full text-center"
                      />
                   </div>
                </div>

                <div className="space-y-8">
                    <div className="space-y-3">
                       <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.2em] block opacity-40">Sector Logic</p>
                       <select 
                          value={scannedData.category}
                          onChange={e => setScannedData({...scannedData, category: e.target.value})}
                          className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all appearance-none cursor-pointer"
                       >
                          {categories.map(c => <option key={c} value={c} className="bg-[var(--bg-card)]">{c}</option>)}
                       </select>
                    </div>

                    <div className="space-y-3">
                       <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.2em] block opacity-40">Metadata Context</p>
                       <input 
                          type="text"
                          value={scannedData.notes}
                          onChange={e => setScannedData({...scannedData, notes: e.target.value})}
                          className="w-full bg-transparent border-b border-[var(--border-color)] focus:border-[var(--accent-primary)] py-3 text-lg font-semibold text-[var(--text-primary)] outline-none transition-all placeholder:opacity-30"
                       />
                    </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    onClick={() => setShowScanModal(false)}
                    className="flex-1 py-4 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={applyScan}
                    className="flex-[2] py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold text-[11px] uppercase tracking-[0.2em] rounded-xl hover:opacity-90 transition-all shadow-2xl"
                  >
                    Authorize Sequence
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
};

export default AddExpense;
