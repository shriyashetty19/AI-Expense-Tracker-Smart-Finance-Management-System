import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { 
  PlusCircle, 
  BarChart2, 
  LayoutDashboard, 
  Target, 
  Zap, 
  Users, 
  List, 
  Sun, 
  Moon,
  Vault,
  Search
} from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import Analytics from './pages/Analytics';
import Transactions from './pages/Transactions';
import Goals from './pages/Goals';
import Subscriptions from './pages/Subscriptions';
import SplitBills from './pages/SplitBills';

// Components
import ChatBot from './components/ChatBot';

function App() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    AOS.init({ duration: 1000, once: true, easing: 'ease-out-cubic' });
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen md:flex-row bg-[var(--bg-primary)]">
        {/* Navigation - Minimal Sidebar */}
        <aside className="sidebar-minimal hidden md:flex p-6 justify-start overflow-y-auto overflow-x-hidden z-50 custom-scrollbar">
          <div className="space-y-20">
            <div className="flex items-center gap-4 px-2 hover:opacity-80 transition-all cursor-pointer">
              <div className="p-3 bg-[var(--accent-cyan)] text-white rounded shadow-[0_0_4px_rgba(157,0,255,0.6)]">
                <Vault size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight leading-none">VaultAI</h1>
              </div>
            </div>

            <nav className="space-y-10">
              <div>
                <p className="px-5 text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mb-5 opacity-30">Analytics</p>
                <div className="space-y-2">
                  <NavLink to="/" icon={<LayoutDashboard size={20} />} label="Overview" />
                  <NavLink to="/add" icon={<PlusCircle size={20} />} label="Allocation" />
                  <NavLink to="/analytics" icon={<BarChart2 size={20} />} label="Insights" />
                  <NavLink to="/transactions" icon={<List size={20} />} label="Ledger" />
                </div>
              </div>
              
              <div>
                <p className="px-5 text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.3em] mb-5 opacity-30">Planning</p>
                <div className="space-y-2">
                  <NavLink to="/goals" icon={<Target size={20} />} label="Targets" />
                  <NavLink to="/subscriptions" icon={<Zap size={20} />} label="Recurring" />
                  <NavLink to="/split" icon={<Users size={20} />} label="Shared" />
                </div>
              </div>
            </nav>
          </div>

          <div className="space-y-8 pb-4 mt-auto pt-8">
             <button 
              onClick={() => setIsDark(!isDark)}
              className="w-full flex items-center justify-between p-4 border border-[var(--border-color)] hover:border-[var(--accent-cyan)] transition-all group bg-[var(--bg-surface)]"
             >
                <div className="flex items-center gap-4">
                   <div className="text-[var(--text-tertiary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                      {isDark ? <Sun size={16} /> : <Moon size={16} />}
                   </div>
                   <span className="text-[12px] font-bold uppercase tracking-widest text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors">{isDark ? 'Light' : 'Dark'}</span>
                </div>
                <div className={`w-8 h-4 border border-[var(--border-color)] p-0.5 transition-colors ${isDark ? 'border-[var(--accent-cyan)]' : 'border-neutral-300'}`}>
                   <div className={`w-2 h-2 bg-[var(--accent-cyan)] shadow-[0_0_1px_#9D00FF] transition-transform duration-300 ${isDark ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
             </button>


          </div>
        </aside>

        {/* Mobile Navigation */}
        <nav className="fixed bottom-0 w-full z-100 md:hidden bg-[var(--bg-card)] border-t border-[var(--border-color)] p-4 flex justify-around items-center shadow-lg">
          <MobileNavLink to="/" icon={<LayoutDashboard size={20} />} />
          <MobileNavLink to="/add" icon={<PlusCircle size={20} />} />
          <MobileNavLink to="/analytics" icon={<BarChart2 size={20} />} />
          <MobileNavLink to="/transactions" icon={<List size={20} />} />
          <button onClick={() => setIsDark(!isDark)} className="p-2 text-[var(--text-secondary)]">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </nav>

        {/* Main Content */}
        <main className="flex-1 min-h-screen relative overflow-x-hidden flex flex-col">
          
          {/* Permanent Command Palette Header */}
          <div className="sticky top-0 z-[60] w-full bg-[var(--bg-primary)] border-b border-[var(--border-color)] px-8 py-4 flex items-center justify-between hidden md:flex">
            <div className="cmd-bar">
              <Search size={16} className="text-[var(--text-tertiary)]" />
              <input type="text" placeholder="Type a command or search..." className="cmd-input" />
              <span className="terminal-label">⌘K</span>
            </div>
          </div>

          <div className="max-w-6xl w-full mx-auto p-4 md:p-8 flex-1 transition-all duration-500 relative z-10">
            <RouteTransition>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/add" element={<AddExpense />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/goals" element={<Goals />} />
                <Route path="/subscriptions" element={<Subscriptions />} />
                <Route path="/split" element={<SplitBills />} />
              </Routes>
            </RouteTransition>
          </div>
        </main>

        {/* Global ChatBot */}
        <ChatBot />
      </div>
    </Router>
  );
}

const NavLink = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link to={to} className={`nav-pill ${isActive ? 'active shadow-lg' : ''}`}>
      <span className={`transition-colors duration-300 ${isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)] opacity-50 group-hover:opacity-100'}`}>
        {icon}
      </span>
      <span className="text-[14px] font-medium tracking-tight">{label}</span>
    </Link>
  );
};

const MobileNavLink = ({ to, icon }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`p-2.5 rounded-lg transition-all duration-300 ${isActive ? 'text-[var(--accent-primary)] bg-[var(--accent-muted)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}`}>
      {icon}
    </Link>
  );
};

const RouteTransition = ({ children }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default App;
