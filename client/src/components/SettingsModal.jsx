import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Moon, Sun, Bell, Globe, DollarSign, ShieldCheck, ShieldAlert, Lock, Mail } from 'lucide-react';
import axios from 'axios';

const SettingsModal = ({ isOpen, onClose, currentCurrency, onCurrencyChange, onRefresh }) => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [notifications, setNotifications] = useState(true);
  const [loading, setLoading] = useState(false);
  
  const [securityData, setSecurityData] = useState({
    emailStatus: 'Verified',
    passwordStrength: 'Strong',
    breachDetected: false,
    suspiciousLogins: 0
  });

  useEffect(() => {
    if (isOpen) {
        fetchSecuritySettings();
    }
  }, [isOpen]);

  const fetchSecuritySettings = async () => {
    try {
        const res = await axios.get('http://localhost:5005/api/expenses/security/integrity');
        // Based on the integrity response, we can infer some profile state if the backend doesn't have a direct/settings getter
        // But we actually have a security profile in the DB. Let's try to get it.
        // For now, let's just keep the state in sync with what was last saved or use the integrity scan as a proxy.
        if (res.data && res.data.profile) {
            setSecurityData(res.data.profile);
        }
    } catch (err) {
        console.error("Error fetching security settings:", err);
    }
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const handleSave = async () => {
    setLoading(true);
    try {
        await axios.put('http://localhost:5005/api/expenses/security/settings', securityData);
        onRefresh();
        onClose();
    } catch (err) {
        console.error("Error saving security settings:", err);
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
            className="relative w-full max-w-lg bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar"
          >
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                System Parameters
              </h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                <X size={22} />
              </button>
            </div>

            <div className="space-y-12">
              {/* Appearance & Global */}
              <div className="space-y-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-tertiary)] opacity-70">Atmosphere & Global</p>
                
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] transition-all hover:border-[var(--accent-primary)]/30">
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg border ${theme === 'dark' ? 'border-[var(--accent-primary)]/20 text-[var(--accent-primary)]' : 'border-[var(--border-color)] text-[var(--text-tertiary)]'}`}>
                               {theme === 'light' ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
                            </div>
                            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">Nocturnal Protocol</span>
                        </div>
                        <button 
                            onClick={toggleTheme}
                            className={`w-10 h-5 rounded-full transition-all flex items-center px-1 ${theme === 'dark' ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-color)]'}`}
                        >
                            <motion.div 
                                animate={{ x: theme === 'dark' ? 20 : 0 }}
                                className="w-3 h-3 rounded-full bg-white shadow-sm"
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] transition-all hover:border-[var(--accent-primary)]/30">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-tertiary)]">
                                <DollarSign size={18} strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">Primary Valuation</span>
                        </div>
                        <select 
                            value={currentCurrency}
                            onChange={(e) => onCurrencyChange(e.target.value)}
                            className="bg-transparent text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-widest outline-none cursor-pointer appearance-none text-right pr-2"
                        >
                            <option value="$">USD ($)</option>
                            <option value="€">EUR (€)</option>
                            <option value="₹">INR (₹)</option>
                            <option value="£">GBP (£)</option>
                        </select>
                    </div>
                </div>
              </div>                  {/* Security Profile */}
              <div className="space-y-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-tertiary)] opacity-70">Integrity Vectors</p>
                
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] transition-all hover:border-[var(--accent-primary)]/30">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-tertiary)]">
                                <Mail size={18} strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">Communication Node</span>
                        </div>
                        <select 
                            value={securityData.emailStatus}
                            onChange={(e) => setSecurityData({...securityData, emailStatus: e.target.value})}
                            className="bg-transparent text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-widest outline-none cursor-pointer appearance-none text-right pr-2"
                        >
                            <option value="Verified">Verified</option>
                            <option value="Unverified">Unverified</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] transition-all hover:border-[var(--accent-primary)]/30">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-tertiary)]">
                                <Lock size={18} strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">Cipher Strength</span>
                        </div>
                        <select 
                            value={securityData.passwordStrength}
                            onChange={(e) => setSecurityData({...securityData, passwordStrength: e.target.value})}
                            className="bg-transparent text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-widest outline-none cursor-pointer appearance-none text-right pr-2"
                        >
                            <option value="Strong">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Weak">Low</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] transition-all hover:border-[var(--accent-primary)]/30">
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg border transition-all ${securityData.breachDetected ? 'border-[var(--accent-red)]/20 text-[var(--accent-red)] animate-pulse' : 'border-[var(--border-color)] text-[var(--text-tertiary)]'}`}>
                                <ShieldAlert size={18} strokeWidth={1.5} />
                            </div>
                            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">Active Surveillance</span>
                        </div>
                        <button 
                            onClick={() => setSecurityData({...securityData, breachDetected: !securityData.breachDetected})}
                            className={`w-10 h-5 rounded-full transition-all flex items-center px-1 ${securityData.breachDetected ? 'bg-[var(--accent-red)]' : 'bg-[var(--border-color)]'}`}
                        >
                            <motion.div 
                                animate={{ x: securityData.breachDetected ? 20 : 0 }}
                                className="w-3 h-3 bg-white rounded-full shadow-sm"
                            />
                        </button>
                    </div>
                </div>
              </div>

              <div className="pt-8 mb-4">
                <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-[var(--bg-primary)] border-t-transparent rounded-full animate-spin" />
                    ) : 'Confirm Configuration'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
