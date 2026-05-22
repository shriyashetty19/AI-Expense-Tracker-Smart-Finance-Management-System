import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Wallet, Target, TrendingUp, Zap, Info, CheckCircle2, AlertCircle, CircleEllipsis } from 'lucide-react';

const IntegrityModal = ({ isOpen, onClose, data }) => {
  const [displayedScore, setDisplayedScore] = React.useState(0);

  React.useEffect(() => {
    if (isOpen && data?.score !== undefined) {
      const target = data.score;
      const duration = 1500;
      let startTime = null;

      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        setDisplayedScore(Math.floor(progress * target));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    } else if (!isOpen) {
      setDisplayedScore(0);
    }
  }, [isOpen, data?.score]);

  if (!data) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Optimal': return 'text-emerald-500 bg-emerald-500/10';
      case 'Stable': return 'text-emerald-500 bg-emerald-500/10';
      case 'Compromise-Free': return 'text-emerald-500 bg-emerald-500/10';
      case 'Moderate': return 'text-amber-500 bg-amber-500/10';
      case 'Warning': return 'text-amber-500 bg-amber-500/10';
      case 'Alerted': return 'text-amber-500 bg-amber-500/10';
      case 'Critical': return 'text-rose-500 bg-rose-500/10';
      case 'Breached': return 'text-rose-500 bg-rose-500/10';
      case 'Accelerated': return 'text-rose-500 bg-rose-500/10';
      case 'Danger': return 'text-rose-500 bg-rose-500/10';
      default: return 'text-[var(--text-secondary)] bg-[var(--bg-primary)]';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Optimal': return <CheckCircle2 size={16} />;
      case 'Stable': return <CheckCircle2 size={16} />;
      case 'Compromise-Free': return <CheckCircle2 size={16} />;
      case 'Warning': return <AlertCircle size={16} />;
      case 'Alerted': return <AlertCircle size={16} />;
      case 'Moderate': return <CircleEllipsis size={16} />;
      case 'Critical': return <TrendingUp size={16} className="rotate-180" />; 
      case 'Breached': return <Zap size={16} />;
      case 'Accelerated': return <TrendingUp size={16} />;
      default: return <Info size={16} />;
    }
  };

  const getFactorIcon = (label) => {
    const l = label.toLowerCase();
    if (l.includes('budget')) return <Wallet size={16} />;
    if (l.includes('velocity') || l.includes('spending')) return <Zap size={16} />;
    if (l.includes('savings') || l.includes('leak') || l.includes('password')) return <TrendingUp size={16} />;
    if (l.includes('goal') || l.includes('activity')) return <Target size={16} />;
    return <Info size={16} />;
  };

  const getFinancialLabel = (label) => {
    const l = label.toLowerCase();
    if (l.includes('password')) return 'Budget Discipline';
    if (l.includes('leak')) return 'Savings Shield';
    if (l.includes('activity')) return 'Goal Momentum';
    if (l.includes('spending')) return 'Spending Velocity';
    return label;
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
                Integrity Assessment
              </h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                <X size={22} />
              </button>
            </div>

            <div className="flex flex-col items-center mb-12">
                <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="80" cy="80" r="74" fill="transparent" stroke="var(--border-color)" strokeWidth="4" className="opacity-40" />
                        <motion.circle 
                            cx="80" cy="80" r="74" fill="transparent" 
                            stroke="var(--accent-primary)" 
                            strokeWidth="4" 
                            strokeDasharray="465" 
                            initial={{ strokeDashoffset: 465 }}
                            animate={{ strokeDashoffset: 465 - (465 * data.score) / 100 }}
                            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                        <motion.span 
                            className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight"
                            key={displayedScore}
                        >
                            {displayedScore}
                        </motion.span>
                        <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mt-1 opacity-70">Percentile</span>
                    </div>
                </div>
            </div>

            <div className="space-y-3">
              {data.breakdown.map((item, index) => (
                <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] group hover:border-[var(--accent-primary)]/30 transition-all"
                >
                    <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg border transition-all ${getStatusColor(item.status)}`}>
                            {getFactorIcon(item.label)}
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-primary)]">
                                {getFinancialLabel(item.label)}
                            </p>
                            <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-widest mt-0.5 opacity-60">Sequence: {item.value}/{[30, 20, 25, 25][index] || 25}</p>
                        </div>
                    </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[var(--border-color)]">
                <div className="p-5 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                    <p className="text-[10px] text-[var(--text-tertiary)] font-bold flex items-center gap-2 uppercase tracking-[0.2em] mb-3 border-b border-[var(--border-color)] pb-3">
                        <TrendingUp size={12} className="text-[var(--accent-primary)]" /> System Intuition
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] font-medium leading-relaxed opacity-80">
                        {data.score > 80 
                            ? "Fiscal integrity remains in high-precision alignment. Protocol patterns are consistent. Performance exceeds benchmarks."
                            : "Minor turbulence detected in capital velocity. System recommends immediate realignment of safety thresholds."}
                    </p>
                </div>
            </div>

            <button 
                onClick={onClose}
                className="w-full mt-10 py-4 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-xl text-[11px] font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl"
            >
                Confirm Analysis
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default IntegrityModal;
