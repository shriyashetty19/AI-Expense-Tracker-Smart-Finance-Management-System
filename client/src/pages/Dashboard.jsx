import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Wallet, CreditCard, Plus, Scan, Search, Download, Trash2, History,
  Eye, EyeOff, Settings, Edit3, Save, ShieldCheck, TrendingUp, Lightbulb, 
  AlertTriangle, Sparkles, ArrowRight, Calendar, X, Bell, Info, ShieldAlert, Zap
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import Tooltip from '../components/Tooltip';
import SettingsModal from '../components/SettingsModal';
import AuditLedgerModal from '../components/AuditLedgerModal';
import QuickAddModal from '../components/QuickAddModal';
import CameraScannerModal from '../components/CameraScannerModal';
import AddIncomeModal from '../components/AddIncomeModal';
import IntegrityModal from '../components/IntegrityModal';

// High-Precision Cyber-Precision Components
const CyberBar = (props) => {
  const { x, y, width, height, fill } = props;
  if (!height) return null;
  
  return (
    <g>
      {/* High-Precision Solid Body - Using the theme accent color directly */}
      <rect 
        x={x} 
        y={y + 2} 
        width={width} 
        height={height - 2} 
        fill={fill} 
        stroke={fill}
        strokeWidth="1"
        style={{ opacity: 0.85 }}
      />
      {/* Neon Top-Cap */}
      <rect x={x} y={y} width={width} height={2} fill={fill} />
      {/* High-Intensity Glow */}
      <rect x={x} y={y} width={width} height={2} fill={fill} style={{ filter: 'blur(1px)', opacity: 0.8 }} />
    </g>
  );
};

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget] = useState(5000);
  const [categoryLimits, setCategoryLimits] = useState({ Food: 2000, Transport: 1000, Shopping: 1000, Bills: 500, Others: 500 });
  const [insights, setInsights] = useState([]);
  const [badges, setBadges] = useState([]);
  const [dailyLimit, setDailyLimit] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [netWorth, setNetWorth] = useState(0);
  const [healthScore, setHealthScore] = useState(100);
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [editBudget, setEditBudget] = useState(budget);
  const [editCatLimits, setEditCatLimits] = useState(categoryLimits);
  const [editDailyLimit, setEditDailyLimit] = useState(dailyLimit);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [isAddingIncome, setIsAddingIncome] = useState(false);
  const [isScanningCamera, setIsScanningCamera] = useState(false);
  const [scanData, setScanData] = useState(null);
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem('currency');
    // Force Rupees if it was previously the default Dollar or if nothing is set
    if (!saved || saved === '$') return '₹';
    return saved;
  });
  const [customSymbol, setCustomSymbol] = useState('');
  const [telemetryActive, setTelemetryActive] = useState(false);
  const [isEditingLabels, setIsEditingLabels] = useState(false);
  const [newCat, setNewCat] = useState('');
  const [integrityData, setIntegrityData] = useState(null);
  const [isIntegrityOpen, setIsIntegrityOpen] = useState(false);
  const [displayedScore, setDisplayedScore] = useState(0);

  // Animate Integrity Score Counter
  useEffect(() => {
    if (integrityData?.score !== undefined) {
      const target = integrityData.score;
      const start = displayedScore;
      const duration = 2000;
      let startTime = null;

      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const current = Math.floor(start + (target - start) * progress);
        setDisplayedScore(current);
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [integrityData?.score]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('currency', currency);
  }, [currency]);
  
  // Custom Labels from LocalStorage with safety fallback
  const [labels, setLabels] = useState(() => {
    const defaultLabels = {
      spentMonth: 'Total Spent',
      spendingCap: 'Total Budgeted',
      remaining: 'Money Remaining',
      budgetBalance: 'Budget Balance',
      limitUsed: 'Limit Used',
      headerTitle: 'Overview',
      headerSub: 'Track your spending, manage budgets, and see where your money goes.'
    };
    try {
      const saved = localStorage.getItem('dashboard_labels');
      // Merge saved labels, but overwrite if it's the old default
      const parsed = saved ? JSON.parse(saved) : {};
      if (parsed.headerTitle === 'Finance Dashboard') {
         parsed.headerTitle = 'Overview';
      }
      return { ...defaultLabels, ...parsed };
    } catch (e) {
      return defaultLabels;
    }
  });

  useEffect(() => {
    localStorage.setItem('dashboard_labels', JSON.stringify(labels));
  }, [labels]);

  const updateLabel = (key, value) => {
    setLabels(prev => ({ ...prev, [key]: value }));
  };

  const addCategory = () => {
    if (!newCat.trim()) return;
    setEditCatLimits(prev => ({ ...prev, [newCat.trim()]: 0 }));
    setNewCat('');
  };

  const removeCategory = (cat) => {
    const next = { ...editCatLimits };
    delete next[cat];
    setEditCatLimits(next);
  };

  // Simulated Telemetry / Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryActive(true);
      setTimeout(() => setTelemetryActive(false), 1000);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    fetchData(currentMonth);
  }, []);

  const fetchData = async (month) => {
    setIsLoading(true);
    try {
      const [expRes, budRes, insRes, intRes] = await Promise.all([
        axios.get('http://localhost:5005/api/expenses'),
        axios.get(`http://localhost:5005/api/expenses/budget/${month}`),
        axios.get(`http://localhost:5005/api/expenses/insights/${month}`),
        axios.get('http://localhost:5005/api/expenses/security/integrity')
      ]);

      setExpenses(expRes.data);
      setIntegrityData(intRes.data);
      if(budRes.data && budRes.data.monthlyLimit) {
        setBudget(budRes.data.monthlyLimit);
        if (budRes.data.categoryLimits) setCategoryLimits(budRes.data.categoryLimits);
      }
      
      if (insRes.data) {
        setHealthScore(insRes.data.healthScore);
        setInsights(insRes.data.insights || []);
        setBadges(insRes.data.badges || []);
        const explicitDaily = insRes.data.dailyLimit || 0;
        setDailyLimit(explicitDaily);
        setEditDailyLimit(explicitDaily);
        setTotalSpent(Number(insRes.data.totalSpent || 0));
        setTotalIncome(Number(insRes.data.totalIncome || 0));
        setNetWorth(Number(insRes.data.netWorth || 0));

        const newNotifs = [];
        const percent = (expRes.data.reduce((a,c) => a + Number(c.amount || 0), 0) / (Number(budRes.data.monthlyLimit) || 5000)) * 100;
        if (percent > 90) newNotifs.push({ id: 1, type: 'critical', text: "Liquidity Alert: Critical budget utilization threshold exceeded." });
        
        // Calculate spentToday locally for notification check
        const d = new Date();
        const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        
        const localSpentToday = expRes.data.filter(e => e.date === todayStr)
            .reduce((a, b) => a + Number(b.amount || 0), 0);

        if (explicitDaily > 0 && localSpentToday > explicitDaily) {
          newNotifs.push({ id: 2, type: 'critical', text: `Alert: You've exceeded today's budget by ${currency}${(localSpentToday - explicitDaily).toLocaleString()}.` });
        }
        if (newNotifs.length > 0) {
            setNotifications(newNotifs);
            setTimeout(() => setNotifications([]), 6000);
        }
      }
    } catch (err) {
      console.error("Error fetching dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const budgetPercentage = Math.min((totalSpent / budget) * 100, 100);
  const chartData = expenses.slice(0, 15).reverse().map(e => ({
    name: new Date(e.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    amount: Number(e.amount || 0)
  }));

  const pieData = Object.entries(
    expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + Number(curr.amount || 0);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const spentToday = expenses
    .filter(exp => {
      const d = new Date();
      const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return exp.date === todayStr;
    })
    .reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899'];

  const formatCurrency = (val, blurOverride = false) => {
    const formatted = `${currency}${Math.abs(val).toLocaleString()}`;
    return (
      <span className={ (isPrivacyMode || blurOverride) ? 'blur-stats select-none font-mono tracking-tighter' : 'transition-ultra font-mono tracking-tighter' }>
        {formatted}
      </span>
    );
  };

  const LiveLabel = ({ labelKey, className = "" }) => {
    if (!isEditingLabels) return <span className={className}>{labels[labelKey]}</span>;
    return (
      <input 
        autoFocus
        type="text"
        value={labels[labelKey]}
        onChange={(e) => updateLabel(labelKey, e.target.value)}
        onBlur={() => setIsEditingLabels(false)}
        className={`${className} bg-[var(--bg-primary)] border-b border-[var(--accent-blue)] outline-none min-w-[50px] inline-block`}
        onClick={(e) => e.stopPropagation()}
      />
    );
  };

  const handleUpdateBudget = async () => {
    try {
      const today = new Date();
      const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      await axios.put(`http://localhost:5005/api/expenses/budget/${currentMonth}`, {
        monthlyLimit: editBudget,
        categoryLimits: editCatLimits,
        dailyLimit: editDailyLimit || undefined
      });
      setBudget(editBudget);
      setCategoryLimits(editCatLimits);
      setDailyLimit(editDailyLimit);
      setIsEditingBudget(false);
      
      // Success Notification
      const successNotif = { 
        id: Date.now(), 
        type: 'success', 
        text: "Your budget settings have been saved." 
      };
      setNotifications(prev => [...prev, successNotif]);
      setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== successNotif.id)), 4000);
    } catch (err) {
      console.error(err);
    }
  };



  return (
    <>
      <div className="space-y-16 animate-editorial-fade">      {/* System Controls */}
      <div className="absolute top-10 right-10 flex gap-3 z-[50]">
        <Tooltip text="Edit Labels" position="bottom">
          <button 
            onClick={() => setIsEditingLabels(!isEditingLabels)} 
            className={`p-2 border rounded-lg transition-all btn-tactile ${isEditingLabels ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]' : 'text-[var(--text-secondary)] border-[var(--border-color)]'}`}
          >
            <Edit3 size={15} />
          </button>
        </Tooltip>

        {isEditingLabels && (
          <motion.div 
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="flex items-center gap-1.5 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-1.5 shadow-lg ml-2 overflow-hidden"
          >
            {['$', '₹', '€', '£', '¥'].map(sym => (
              <button 
                key={sym}
                onClick={() => setCurrency(sym)}
                className={`w-9 h-9 rounded-md text-sm font-semibold transition-all ${currency === sym ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]' : 'hover:bg-[var(--bg-primary)] text-[var(--text-secondary)]'}`}
              >
                {sym}
              </button>
            ))}
          </motion.div>
        )}

        <Tooltip text="Privacy Mode" position="bottom">
          <button 
            onClick={() => setIsPrivacyMode(!isPrivacyMode)}
            className={`p-2 border rounded-lg transition-all btn-tactile ${isPrivacyMode ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] border-[var(--text-primary)]' : 'text-[var(--text-secondary)] border-[var(--border-color)]'}`}
          >
            {isPrivacyMode ? <Eye size={15} /> : <EyeOff size={15} />}
          </button>
        </Tooltip>
        <Tooltip text="Settings" position="bottom">
          <button onClick={() => setIsSettingsOpen(true)} className="p-2 border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] btn-tactile">
            <Settings size={15} />
          </button>
        </Tooltip>
      </div>

      {/* Executive Header */}
      <header className="flex flex-col gap-8 relative z-30 py-12  -mx-8 md:-mx-16 px-8 md:px-16 mb-4">
        <div className="max-w-4xl">
           <h1 className="text-5xl md:text-7xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.1]">
            <LiveLabel labelKey="headerTitle" />
          </h1>
          <p className="text-[var(--text-secondary)] mt-6 font-medium text-xl opacity-60 max-w-2xl leading-relaxed">
            <LiveLabel labelKey="headerSub" />
          </p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap gap-5 mt-4">
          <button 
            onClick={() => setIsAddingExpense(true)}
            className="btn-primary-action px-6 py-3 flex items-center gap-2.5 font-semibold text-sm rounded-md"
          >
            <Plus size={18} strokeWidth={2.5} /> Record Expense
          </button>
          
          <button 
            onClick={() => setIsScanningCamera(true)}
            className="px-6 py-3 border border-[var(--border-color)] text-[var(--text-secondary)] rounded-md flex items-center gap-2.5 btn-tactile font-semibold text-sm"
          >
            <Scan size={18} /> 
            Scan
          </button>

          <button 
            onClick={() => setIsLedgerOpen(true)}
            className="px-6 py-3 border border-[var(--border-color)] text-[var(--text-secondary)] rounded-md flex items-center gap-2.5 btn-tactile font-semibold text-sm relative"
          >
            <History size={18} /> History
            {expenses.length > 0 && (
              <span className="ml-2 bg-[var(--text-primary)] text-[var(--bg-primary)] text-[10px] terminal-value px-1.5 py-0.5 rounded">
                {expenses.length}
              </span>
            )}
          </button>

          <button 
            onClick={() => {
               const notif = { id: Date.now(), type: 'success', text: "Financial report analysis dispatched to download." };
               setNotifications(prev => [...prev, notif]);
               setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== notif.id)), 4000);
            }}
            className="px-6 py-3 bg-transparent border border-[var(--border-color)] text-[var(--text-secondary)] rounded-md flex items-center gap-2.5 hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-all font-semibold text-sm"
          >
            <Download size={18} /> Export Data
          </button>
        </div>
      </header>

      {/* Modern Bento Grid */}
      <div className="bento-layout">
        
        {/* Net Worth Card (Large) */}
        <motion.div 
          onClick={() => {
            const notif = { id: Date.now(), type: 'info', text: "Refreshing allocation data..." };
            setNotifications(prev => [...prev, notif]);
            setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== notif.id)), 3000);
          }}
          className="bento-card p-12 md:col-span-8 flex flex-col justify-between group relative cursor-pointer active:scale-[0.99] transition-all bg-[var(--bg-surface)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-between items-start relative z-10">
            <div className="flex-1 mr-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="terminal-label">
                  <LiveLabel labelKey="spentMonth" />
                </span>
                <div className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[9px] terminal-value uppercase tracking-wider flex items-center gap-1 border border-emerald-500/20">
                  <Activity size={10} /> STATUS_LIVE
                </div>
              </div>
              <div 
                onClick={() => setIsEditingBudget(true)}
                className="group/edit flex items-center gap-4 cursor-pointer"
              >
                <h2 className="text-5xl md:text-7xl font-bold mt-2 text-[var(--text-primary)] tracking-tighter">
                  {formatCurrency(totalSpent)}
                </h2>
                <div className="p-2 bg-[var(--bg-primary)] rounded-full border border-[var(--border-color)] opacity-0 group-hover/edit:opacity-100 transition-all">
                  <Edit3 size={14} className="text-[var(--text-secondary)]" />
                </div>
              </div>
              <p className="text-base text-[var(--text-secondary)] font-medium mt-6 opacity-50 italic">
                Monthly allocation utilized as of {new Date().toLocaleDateString([], { month: 'long', day: 'numeric' })}.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] shadow-sm">
              <Wallet size={24} strokeWidth={1.5} />
            </div>
          </div>
          
          <div className="mt-14 space-y-6 relative z-10">
            <div className="flex justify-between items-end">
              <div className="space-y-2 flex-1">
                <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em]">
                  <LiveLabel labelKey="remaining" />
                </p>
                <div 
                  onClick={() => setIsEditingBudget(true)}
                  className="flex items-center gap-3 cursor-pointer group/subedit w-fit"
                >
                   <p className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">{formatCurrency(netWorth)}</p>
                   <span className="text-[10px] font-bold px-2 py-0.5 rounded border border-[var(--border-color)] text-[var(--text-tertiary)] uppercase tracking-wider">
                      Balance
                   </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">{budgetPercentage.toFixed(0)}%</p>
                <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em]">
                  Utilized
                </p>
              </div>
            </div>
            <div className="w-full bg-[var(--bg-primary)] rounded-full h-1.5 overflow-hidden border border-[var(--border-color)]">
               <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${budgetPercentage}%` }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full rounded-full transition-all duration-500 ${budgetPercentage > 90 ? 'bg-[var(--accent-red)]' : 'bg-[var(--accent-primary)]'}`}
               />
            </div>
          </div>
        </motion.div>

        <motion.div 
          onClick={() => setIsIntegrityOpen(true)}
          className="bento-card p-12 md:col-span-4 flex flex-col items-center justify-center text-center group/integrity transition-all border-[var(--border-color)]"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="absolute top-8 w-full px-10 flex justify-between items-center z-10">
              <div className="flex items-center gap-2">
              </div>
              <Activity size={14} className="text-[var(--text-tertiary)] group-hover/integrity:text-[var(--accent-cyan)] transition-all" />
          </div>
          
          <div className="relative w-44 h-44 flex items-center justify-center mt-6 rounded-full border border-[var(--border-color)] group-hover/integrity:border-[var(--accent-cyan)] transition-all bg-[var(--bg-surface)]">
            <svg className="w-full h-full transform -rotate-90 relative z-10">
              <circle cx="88" cy="88" r="76" fill="transparent" stroke="var(--border-color)" strokeWidth="1" />
              <motion.circle 
                cx="88" cy="88" r="76" fill="transparent" 
                stroke="var(--accent-cyan)" 
                strokeWidth="1" 
                strokeDasharray="477.5" 
                initial={{ strokeDashoffset: 477.5 }}
                animate={{ strokeDashoffset: 477.5 - (477.5 * (integrityData?.score || 0)) / 100 }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                strokeLinecap="square"
                style={{ filter: 'drop-shadow(0 0 1px #9D00FF)' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center z-10">
              <motion.span 
                className="text-6xl font-semibold text-[var(--text-primary)] tracking-tight"
                key={displayedScore}
              >
                {displayedScore}
              </motion.span>
              <span className="text-[10px] font-bold text-[var(--accent-cyan)] uppercase tracking-[0.2em] mt-1">Status</span>
            </div>
          </div>

          <div className="mt-10 space-y-4 w-full relative z-10">
            <AnimatePresence mode="wait">
              <motion.div 
                key={integrityData?.score}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex flex-col items-center gap-3"
              >
                <div className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                  integrityData?.score > 80 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                  integrityData?.score > 50 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 
                  'bg-rose-500/10 text-rose-500 border-rose-500/20'
                }`}>
                  {integrityData?.score > 80 ? "Optimal Resilience" : integrityData?.score > 50 ? "System Drift" : "Breach Detected"}
                </div>
                
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed font-medium opacity-70 max-w-[200px]">
                  {integrityData?.score > 95 ? "Allocation strategies performing at peak efficiency." : 
                   integrityData?.score > 80 ? "Protocol integrity verified. Reserves maintained." :
                   integrityData?.score > 50 ? "Minor deviation in velocity thresholds." :
                   "Immediate fiscal intervention protocol engaged."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Velocity Chart (Wide) */}
        <motion.div 
          className="bento-card p-8 md:col-span-8 hover:border-[var(--border-hover)] transition-all duration-300"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 flex-1">
              Spending Velocity
            </h3>
            <span className="terminal-label opacity-40">CHART_01_VEL</span>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded bg-[var(--text-primary)]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">Amount</span>
               </div>
            </div>
          </div>
          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <RechartsTooltip 
                  cursor={{ fill: 'var(--accent-primary)', opacity: 0.1 }}
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-card)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 'var(--radius-md)', 
                    boxShadow: 'var(--shadow-md)',
                    padding: '10px 14px'
                  }}
                  itemStyle={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '13px' }}
                  labelStyle={{ color: 'var(--text-tertiary)', fontSize: '10px', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.1em' }}
                />
                 <Bar 
                    dataKey="amount" 
                    fill="#9D00FF" 
                    shape={<CyberBar />}
                    barSize={24}
                    animationDuration={1500}
                  />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Sector Allocation & Insights (Vertical Flow) */}
        <div className="md:col-span-4 grid grid-rows-2 gap-8">
            <motion.div 
              onClick={() => setIsEditingBudget(true)}
              className="bento-card p-6 flex flex-col items-center justify-center cursor-pointer group/allocation"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="h-40 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={pieData} 
                      innerRadius={50} 
                      outerRadius={65} 
                      paddingAngle={4} 
                      dataKey="value" 
                      stroke="none"
                      animationDuration={1000}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#9D00FF' : '#FF00E5'} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                   <CreditCard size={20} className="text-[var(--text-tertiary)] group-hover/allocation:text-[var(--accent-primary)] transition-all" />
                </div>
              </div>
              <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] mt-2">Sector Allocation</span>
            </motion.div>

            <motion.div 
              onClick={() => setIsAddingIncome(true)}
              className="bento-card p-6 flex flex-col justify-between cursor-pointer group/income"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="terminal-label mb-2">Portfolio Inflow</p>
                  <h4 className="text-3xl font-bold text-[var(--text-primary)] tracking-tighter">+{formatCurrency(totalIncome)}</h4>
                </div>
                <div className="p-2.5 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-[var(--text-secondary)] group-hover/income:text-[var(--accent-primary)] transition-all">
                  <TrendingUp size={20} />
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">
                  <span>Burn Rate</span>
                  <span className="text-[var(--text-primary)]">{((totalSpent / (totalIncome || 1)) * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-[var(--bg-primary)] rounded-full h-1 overflow-hidden border border-[var(--border-color)]">
                   <div className="h-full bg-[var(--accent-primary)] rounded-full opacity-80" style={{ width: `${Math.min((totalSpent / (totalIncome || 1)) * 100, 100)}%` }} />
                </div>
              </div>
            </motion.div>
        </div>

      </div>

      <div className="section-divider" />

      {/* Strategic Insights & Daily Ceiling */}
      <div className="bento-layout mt-8">
        
        {/* Smart Insights (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <Zap size={18} className="text-[var(--accent-primary)]" />
              Intelligence Feed
            </h3>
            <span className="terminal-label opacity-40">LAST_UPDATE: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights && insights.length > 0 ? (
              insights.map((insight, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + (i * 0.1) }}
                  className="bg-[var(--bg-card)] rounded-lg border border-[var(--border-color)] shadow-sm p-5 flex flex-col gap-3 hover:border-[var(--border-hover)] transition-all duration-300"
                >
                  <div className="flex items-center gap-2">
                    {insight.type === 'danger' ? <AlertTriangle size={14} className="text-[var(--accent-red)]" /> : <Sparkles size={14} className="text-[var(--text-primary)]" />}
                    <span className="text-[9px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em]">{insight.type || 'System'}</span>
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-primary)] leading-relaxed">
                    {insight.text}
                  </p>
                  <button className="text-[10px] font-bold text-[var(--text-primary)] uppercase tracking-wider mt-1 flex items-center gap-1 hover:gap-1.5 transition-all w-fit">
                    Acknowledge <ArrowRight size={12} />
                  </button>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-16 px-6 flex flex-col items-center justify-center text-center bg-[var(--bg-card)] rounded-lg border border-[var(--border-color)] border-dashed">
                <Sparkles size={24} className="text-[var(--text-tertiary)] opacity-30 mb-3" />
                <p className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">No insights available</p>
                <p className="text-[11px] font-medium text-[var(--text-secondary)] mt-1 max-w-[200px]">Waiting for more fiscal telemetry data.</p>
              </div>
            )}
          </div>
        </div>

        {/* Daily Ceiling (4 cols) */}
        <motion.div 
          className="bento-card p-12 lg:col-span-4 flex flex-col justify-between min-h-[320px] group/ceiling bg-[var(--bg-card)]/50"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em]">Operating Ceiling</h3>
              <button 
                onClick={() => setIsEditingBudget(true)}
                className="p-2 rounded-full border border-[var(--border-color)] text-[var(--text-tertiary)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-all"
              >
                <Edit3 size={12} />
              </button>
            </div>
            <div className="space-y-2">
              <p className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">{formatCurrency(dailyLimit)}</p>
              <p className="text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-[0.15em]">Fixed Daily Safeguard</p>
            </div>
            <div className="mt-12 space-y-5">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]">
                 <span>Current Utilization</span>
                 <span className={spentToday > dailyLimit ? 'text-[var(--accent-red)]' : 'text-[var(--text-primary)]'}>
                   {isNaN((spentToday / (dailyLimit || 1) * 100)) ? '0' : (spentToday / (dailyLimit || 1) * 100).toFixed(0)}%
                 </span>
              </div>
              <div className="w-full bg-[var(--bg-primary)] rounded-full h-1 overflow-hidden border border-[var(--border-color)]">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: isNaN(spentToday / (dailyLimit || 1) * 100) ? 0 : `${Math.min(spentToday / (dailyLimit || 1) * 100, 100)}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${spentToday > dailyLimit ? 'bg-[var(--accent-red)]' : 'bg-[var(--accent-primary)]'}`} 
                 />
              </div>
              
              { spentToday > dailyLimit && (
                 <div className="mt-6 p-4 bg-[var(--bg-primary)] border border-[var(--accent-red)]/10 rounded-xl flex items-center gap-4">
                   <AlertTriangle size={16} className="text-[var(--accent-red)] flex-shrink-0" />
                   <div className="flex flex-col gap-1">
                     <p className="text-[10px] font-bold text-[var(--accent-red)] uppercase tracking-widest">Threshold Breached</p>
                     <p className="text-[11px] font-medium text-[var(--text-secondary)] leading-snug opacity-80">
                       Safe spending envelope exceeded. Velocity cooling required.
                     </p>
                   </div>
                 </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => setIsLedgerOpen(true)}
            className="w-full mt-10 flex items-center justify-center gap-2.5 py-3 rounded-lg border border-[var(--border-color)] text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] transition-all bg-[var(--bg-primary)]"
          >
            <Calendar size={14} /> Historical Ledger
          </button>
        </motion.div>
      </div>

      {/* Capital Planning Modal */}
      <AnimatePresence>
        {isEditingBudget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsEditingBudget(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div 
              initial={{ scale: 0.98, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.98, opacity: 0, y: 10 }}
              className="relative w-full max-w-lg bg-[var(--bg-card)] rounded-lg border border-[var(--border-color)] shadow-lg p-8 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-[var(--text-primary)] uppercase tracking-tight">
                  Parameters
                </h2>
                <button onClick={() => setIsEditingBudget(false)} className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 block">Monthly Allocation</label>
                  <input 
                    type="number" 
                    value={editBudget} 
                    onChange={e => setEditBudget(Number(e.target.value))}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-md py-3 px-4 text-xl font-bold text-[var(--text-primary)] focus:border-[var(--text-primary)] outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 block">Daily Ceiling</label>
                  <input 
                    type="number" 
                    value={editDailyLimit || ''} 
                    onChange={e => setEditDailyLimit(Number(e.target.value))}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-md py-3 px-4 text-xl font-bold text-[var(--text-primary)] focus:border-[var(--text-primary)] outline-none transition-all"
                    placeholder="Auto-calculated"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider block">Constraints</label>
                  <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {Object.entries(editCatLimits).map(([cat, limit]) => (
                      <div key={cat} className="flex items-center gap-3 bg-[var(--bg-card)] p-3 rounded-md border border-[var(--border-color)] hover:border-[var(--border-hover)] transition-all group/cat">
                        <div className="flex-1">
                          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--text-tertiary)] mb-1">{cat}</p>
                          <input 
                            type="number" 
                            value={limit}
                            onChange={e => setEditCatLimits({...editCatLimits, [cat]: Number(e.target.value)})}
                            className="w-full bg-transparent text-sm font-bold text-[var(--text-primary)] outline-none"
                          />
                        </div>
                        <button 
                          onClick={() => removeCategory(cat)}
                          className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--accent-red)] transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Add constraint..."
                      value={newCat}
                      onChange={e => setNewCat(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                      className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-md py-2 px-4 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--text-primary)] outline-none transition-all"
                    />
                    <button 
                      onClick={addCategory}
                      className="px-3 bg-[var(--text-primary)] text-[var(--bg-primary)] rounded-md hover:opacity-90 transition-all font-bold"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <button 
                  onClick={handleUpdateBudget}
                  className="w-full bg-[var(--text-primary)] text-[var(--bg-primary)] py-3 rounded-md text-sm font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-sm"
                >
                  Confirm Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <div className="fixed bottom-8 right-8 z-[200] flex flex-col gap-3">
        <AnimatePresence>
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.98 }}
              className={`p-4 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-md flex items-center gap-4 min-w-[320px] shadow-lg relative overflow-hidden`}
            >
              <div className={`absolute top-0 left-0 w-1 h-full ${
                notif.type === 'critical' || notif.type === 'error' ? 'bg-[var(--accent-red)]' : 'bg-[var(--text-primary)]'
              }`} />
              <div className={`p-2 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] ${
                notif.type === 'critical' || notif.type === 'error' ? 'text-[var(--accent-red)]' : 'text-[var(--text-primary)]'
              }`}>
                <Bell size={18} />
              </div>
              <p className="text-xs font-bold text-[var(--text-primary)] leading-snug">{notif.text}</p>
              <button 
                onClick={() => setNotifications(notifications.filter(n => n.id !== notif.id))}
                className="ml-auto p-1.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      </div>

      {/* New Modals - Moved outside animation container for fixed positioning */}
      <IntegrityModal 
        isOpen={isIntegrityOpen} 
        onClose={() => setIsIntegrityOpen(false)} 
        data={integrityData} 
      />

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        currentCurrency={currency}
        onCurrencyChange={setCurrency}
        onRefresh={() => {
            const today = new Date();
            const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
            fetchData(currentMonth);
        }}
      />
      
      <AuditLedgerModal 
        isOpen={isLedgerOpen} 
        onClose={() => setIsLedgerOpen(false)} 
        expenses={expenses}
        currency={currency}
        onDelete={() => {
            const today = new Date();
            const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
            fetchData(currentMonth);
        }}
      />

      <QuickAddModal 
        isOpen={isAddingExpense} 
        onClose={() => setIsAddingExpense(false)} 
        initialData={scanData}
        categories={Object.keys(categoryLimits)}
        onRefresh={() => {
          const today = new Date();
          const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
          fetchData(currentMonth);
        }} 
      />

      <AddIncomeModal 
        isOpen={isAddingIncome} 
        onClose={() => setIsAddingIncome(false)} 
        onRefresh={() => {
          const today = new Date();
          const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
          fetchData(currentMonth);
        }} 
      />

      <CameraScannerModal
        isOpen={isScanningCamera}
        onClose={() => setIsScanningCamera(false)}
        onScanComplete={(data) => {
          setScanData(data);
          setIsAddingExpense(true); // Open the Quick Record Modal right after
        }}
      />

      {/* Syncing Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
            <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: 10 }}
                className="fixed bottom-8 left-8 z-[200] bg-[var(--bg-card)] border border-[var(--border-color)] rounded-md p-3 shadow-lg flex items-center gap-3"
            >
                <div className="w-4 h-4 border-2 border-[var(--text-primary)] border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">Syncing System State...</span>
            </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Dashboard;
