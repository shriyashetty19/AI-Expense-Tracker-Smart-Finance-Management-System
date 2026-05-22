import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { format, eachDayOfInterval } from 'date-fns';
import { Download, TrendingUp, Clock, Calendar, BarChart2, FileSpreadsheet, Zap, Activity, Info } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '$');
  const [viewMode, setViewMode] = useState('daily');

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:5005/api/expenses'),
      axios.get('http://localhost:5005/api/expenses/income')
    ]).then(([expRes, incRes]) => {
      setExpenses(expRes.data);
      setIncomes(incRes.data);
    }).catch(console.error);
  }, []);

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899'];

  const categoryData = expenses.reduce((acc, curr) => {
    const existing = acc.find(item => item.name === curr.category);
    const amount = Number(curr.amount || 0);
    if (existing) existing.value += amount;
    else acc.push({ name: curr.category, value: amount });
    return acc;
  }, []);

  const timeData = [
    { name: 'Morning', value: 0 },
    { name: 'Afternoon', value: 0 },
    { name: 'Evening', value: 0 },
    { name: 'Night', value: 0 }
  ];

  expenses.forEach(curr => {
    const hour = new Date(curr.date).getHours();
    const amount = Number(curr.amount || 0);
    if (hour >= 5 && hour < 12) timeData[0].value += amount;
    else if (hour >= 12 && hour < 17) timeData[1].value += amount;
    else if (hour >= 17 && hour < 21) timeData[2].value += amount;
    else timeData[3].value += amount;
  });

  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const currentMonthDays = eachDayOfInterval({
    start: startOfMonth,
    end: today
  });

  let cumulativeExp = 0;
  let cumulativeInc = 0;

  const trendData = currentMonthDays.map(date => {
    const dayStr = format(date, 'dd MMM');
    const targetDateStr = format(date, 'yyyy-MM-dd');
    
    const dayExp = expenses.filter(exp => exp.date === targetDateStr)
                           .reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

    const dayInc = incomes.filter(inc => inc.date === targetDateStr)
                           .reduce((sum, inc) => sum + Number(inc.amount || 0), 0);

    cumulativeExp += dayExp;
    cumulativeInc += dayInc;

    return { 
      date: dayStr, 
      Expenses: cumulativeExp, 
      Income: cumulativeInc,
      dailyExp: dayExp, // Storing daily for the tooltip if needed
      dailyInc: dayInc
    };
  });

  const last6Months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return { month: d.getMonth(), year: d.getFullYear(), label: format(d, 'MMM yy') };
  }).reverse();

  const monthlyTrendData = last6Months.map(m => {
    const monthExp = expenses.filter(exp => {
      const d = new Date(exp.date);
      return d.getMonth() === m.month && d.getFullYear() === m.year;
    }).reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

    const monthInc = incomes.filter(inc => {
      const d = new Date(inc.date);
      return d.getMonth() === m.month && d.getFullYear() === m.year;
    }).reduce((sum, inc) => sum + Number(inc.amount || 0), 0);

    return { date: m.label, Expenses: monthExp, Income: monthInc };
  });

  const weekdayData = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, d) => ({
    name: day,
    value: expenses.reduce((sum, exp) => new Date(exp.date).getDay() === d ? sum + Number(exp.amount || 0) : sum, 0)
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--bg-card)] p-3 rounded-md shadow-xl border border-[var(--border-color)]">
          <p className="font-bold text-[8px] uppercase tracking-widest text-[var(--text-tertiary)] mb-2 border-b border-[var(--border-color)] pb-1">{label || payload[0].name}</p>
          <div className="space-y-1.5">
             {payload.map((p, i) => (
                <div key={i} className="flex items-center justify-between gap-6">
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color || p.fill }} />
                      <span className="text-[9px] font-bold text-[var(--text-primary)] uppercase tracking-tight">{p.name}</span>
                   </div>
                   <span className="text-xs font-bold text-[var(--text-primary)]">{currency}{p.value.toLocaleString()}</span>
                </div>
             ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    doc.setFontSize(22);
    doc.text('VaultAI - Personal Finance Report', 14, 22);
    doc.autoTable({
      startY: 30,
      head: [['Metric', 'Value']],
      body: [
        ['Total Spent', `${currency} ${total.toLocaleString()}`],
        ['Total Transactions', `${expenses.length} Records`],
      ],
      theme: 'grid'
    });
    doc.save(`VaultAI_Report_${format(new Date(), 'MMM_yyyy')}.pdf`);
  };

  return (
    <div className="space-y-12 pb-24 pt-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-4">
        <div>
          <h1 className="text-5xl font-semibold text-[var(--text-primary)] tracking-tight">Intelligence</h1>
          <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mt-3 opacity-60">
            Advanced quantitative audit of capital flow sequences.
          </p>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={exportPDF}
            className="flex items-center gap-2 border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] px-6 py-3 rounded-xl transition-all font-bold text-[11px] uppercase tracking-widest shadow-sm hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
          >
            <Download size={14} strokeWidth={2} /> Export Intelligence
          </button>
        </div>
      </header>

      {/* Main Trends View (Wide) */}
      <motion.div 
        className="bento-card p-8 bg-[var(--bg-card)]"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-between items-center mb-12 pb-8 border-b border-[var(--border-color)]">
            <div className="flex flex-col gap-1">
              <h3 className="text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-[0.2em] flex items-center gap-2">
                Capital Flow Dynamics
              </h3>
            </div>
            <div className="flex items-center gap-8">
               <div className="flex bg-[var(--bg-primary)] p-1.5 rounded-xl border border-[var(--border-color)]">
                  <button 
                    onClick={() => setViewMode('daily')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'daily' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-tertiary)]'}`}
                  >
                    Phase
                  </button>
                  <button 
                    onClick={() => setViewMode('monthly')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${viewMode === 'monthly' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-tertiary)]'}`}
                  >
                    History
                  </button>
               </div>
               <div className="h-6 w-px bg-[var(--border-color)]" />
               <div className="flex items-center gap-8">
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] opacity-60">Revenue</span>
                    {viewMode === 'daily' && <span className="text-sm font-semibold text-[var(--text-primary)] mt-1">{currency}{cumulativeInc.toLocaleString()}</span>}
                 </div>
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.15em] opacity-60">Outflow</span>
                    {viewMode === 'daily' && <span className="text-sm font-semibold text-[var(--text-primary)] mt-1">{currency}{cumulativeExp.toLocaleString()}</span>}
                 </div>
               </div>
            </div>
        </div>
        <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === 'daily' ? (
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} dy={15} />
                  <YAxis stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" name="Revenue" dataKey="Income" stroke="#9D00FF" fillOpacity={0.05} fill="#9D00FF" strokeWidth={2} activeDot={{ r: 4, strokeWidth: 0, fill: "#9D00FF" }} />
                  <Area type="monotone" name="Outflow" dataKey="Expenses" stroke="#FF00E5" fillOpacity={0.05} fill="#FF00E5" strokeWidth={1} strokeDasharray="3 3" activeDot={{ r: 3, strokeWidth: 0, fill: "#FF00E5" }} />
                </AreaChart>
              ) : (
                <BarChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} dy={15} />
                  <YAxis stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-primary)', opacity: 0.5 }} />
                  <Bar name="Revenue" dataKey="Income" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} barSize={24} />
                  <Bar name="Outflow" dataKey="Expenses" fill="var(--text-tertiary)" radius={[4, 4, 0, 0]} barSize={24} opacity={0.4} />
                </BarChart>
              )}
            </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Asset Distribution */}
        <motion.div 
            className="bento-card p-8 flex flex-col items-center bg-[var(--bg-card)]"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
        >
            <div className="w-full flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6">
                <h3 className="text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-[0.2em]">Sector Allocation</h3>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#9D00FF' : '#FF00E5'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-10">
                {categoryData.slice(0, 4).map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: index === 0 ? 'var(--accent-primary)' : `rgba(79, 70, 229, ${0.4 - index * 0.08})` }} />
                        <span className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest opacity-70">{entry.name}</span>
                    </div>
                ))}
            </div>
        </motion.div>

        {/* Chronological Audit */}
        <motion.div 
            className="bento-card p-8"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
        >
            <div className="w-full flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6">
                <h3 className="text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-[0.2em]">Temporal Density</h3>
            </div>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeData}>
                    <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} dy={15} />
                    <YAxis stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-primary)', opacity: 0.5 }} />
                    <Bar dataKey="value" name="Volume" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} barSize={36} />
                  </BarChart>
                </ResponsiveContainer>
            </div>
            <p className="text-[10px] font-bold text-[var(--text-tertiary)] mt-12 uppercase tracking-widest flex items-center gap-3 opacity-60">
                <Zap size={14} className="text-[var(--accent-primary)]" /> Peak activity sequence detected in {timeData.sort((a,b)=>b.value-a.value)[0].name.toUpperCase()} interval.
            </p>
        </motion.div>

        {/* Weekday Volatility */}
        <motion.div 
            className="bento-card p-8 md:col-span-2 bg-[var(--bg-card)]"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
        >
            <div className="w-full flex justify-between items-center mb-10 border-b border-[var(--border-color)] pb-6">
                <h3 className="text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-[0.2em]">Cyclical Intensity Audit</h3>
            </div>
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekdayData}>
                    <CartesianGrid strokeDasharray="0" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} dy={15} />
                    <YAxis stroke="var(--text-tertiary)" axisLine={false} tickLine={false} fontSize={9} fontWeight={600} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-primary)', opacity: 0.5 }} />
                    <Bar dataKey="value" name="Intensity" radius={[4, 4, 0, 0]} barSize={48}>
                      {weekdayData.map((entry, index) => (
                        <Cell 
                            key={`cell-${index}`} 
                            fill={entry.value > (expenses.reduce((a,c) => a + Number(c.amount || 0), 0) / 7) * 1.5 ? 'var(--accent-primary)' : 'var(--text-tertiary)'} 
                            opacity={entry.value > (expenses.reduce((a,c) => a + Number(c.amount || 0), 0) / 7) * 1.5 ? 1 : 0.3}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
            </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Analytics;
