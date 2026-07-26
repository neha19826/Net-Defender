import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShieldAlert, Activity, Search, Cpu, Bell, Database, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import PacketAnalyzer from './components/PacketAnalyzer';
import LiveMonitor from './components/LiveMonitor';
import AlertsCenter from './components/AlertsCenter';
import ModelInfo from './components/ModelInfo';
import Login from './components/Login';
import FingerprintIntro from './components/FingerprintIntro';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState('');
  
  const [showIntro, setShowIntro] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [alerts, setAlerts] = useState([]);
  const [systemUptime, setSystemUptime] = useState(0);
  const mainRef = useRef(null);

  // Check persisted login on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('nids_token');
    const savedUser = localStorage.getItem('nids_user');
    if (savedToken) {
      setToken(savedToken);
      setUsername(savedUser || 'Admin');
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setInterval(() => {
      setSystemUptime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const handleLogin = (jwt, user) => {
    setToken(jwt);
    setUsername(user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch('http://127.0.0.1:5000/api/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch(e) { console.error('Logout error', e); }
    
    // Clear state
    localStorage.removeItem('nids_token');
    localStorage.removeItem('nids_user');
    setIsAuthenticated(false);
    setToken(null);
  };

  const formatUptime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: <ShieldAlert size={18} /> },
    { id: 'monitor', label: 'Live Monitor', icon: <Activity size={18} /> },
    { id: 'analyzer', label: 'Packet Analyzer', icon: <Search size={18} /> },
    { id: 'model', label: 'ML Model', icon: <Cpu size={18} /> },
    { id: 'alerts', label: 'Alerts', icon: <Bell size={18} /> }
  ];

  const handleAddAlert = (alert) => {
    setAlerts(prev => [alert, ...prev]);
  };

  // Scroll-spy: track which section is visible as user scrolls the main content
  const handleScroll = (e) => {
    const container = e ? e.currentTarget : mainRef.current;
    if (!container) return;

    const scrollTop = container.scrollTop;
    const clientHeight = container.clientHeight;
    const scrollHeight = container.scrollHeight;
    const sectionIds = ['dashboard', 'monitor', 'analyzer', 'model', 'alerts'];

    // At top of scroll
    if (scrollTop < 50) {
      setActiveSection(sectionIds[0]);
      return;
    }

    // At bottom of scroll
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      setActiveSection(sectionIds[sectionIds.length - 1]);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const triggerY = containerRect.top + containerRect.height * 0.3;

    let current = sectionIds[0];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = id;
        }
      }
    }
    setActiveSection(current);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      handleScroll();
    }, 100);
    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  const scrollToSection = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // If 6-second fingerprint intro is active, show intro splash
  if (showIntro) {
    return (
      <AnimatePresence mode="wait">
        <FingerprintIntro key="intro-splash" onComplete={() => setShowIntro(false)} />
      </AnimatePresence>
    );
  }

  // If not authenticated, return the Login Page with exit animation
  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="login-portal" exit={{ opacity: 0, y: -50, scale: 0.95 }} transition={{ duration: 0.5 }}>
          <Login onLogin={handleLogin} />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Application Layout Wrapper
  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key="app-dashboard"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="h-screen bg-[#030712] text-gray-200 relative font-sans flex flex-col overflow-hidden"
      >
        {/* Top Notification Bar */}
        <motion.div 
          initial={{ y: -50 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="bg-[#0B1120]/80 backdrop-blur-xl border-b border-white/5 text-xs py-2 px-6 flex justify-between items-center z-20 relative"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accentPrimary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accentPrimary"></span>
            </span>
            <span className="text-accentPrimary font-bold tracking-widest hidden sm:inline font-mono">SECURE SESSION ACTIVE</span>
            <span className="text-gray-800 mx-2 hidden sm:inline">|</span>
            <span className="text-gray-500 font-mono">OPERATOR: <strong className="text-accentPrimary">{username}</strong></span>
          </div>
          <div className="flex items-center gap-4 text-gray-400">
            <span className="hidden md:inline">Model: ML Realtime</span>
            <span className="text-gray-600">|</span>
            <span className="font-mono text-[10px] uppercase text-gray-400">Up: {formatUptime(systemUptime)}</span>
            <button onClick={handleLogout} className="ml-4 hover:text-accentDanger transition-colors flex items-center gap-1.5"><LogOut size={14} /> <span className="hidden sm:inline">Logout</span></button>
          </div>
        </motion.div>

        <div className="flex flex-col md:flex-row flex-1 relative z-10 overflow-hidden">
          {/* Sidebar Navigation */}
          <motion.aside 
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-full md:w-64 border-r border-white/5 flex flex-col items-center py-6 px-4 shrink-0 bg-[#0B1120]/40 backdrop-blur-lg"
          >
            <motion.div whileHover={{ scale: 1.05 }} className="flex flex-col items-start gap-1 mb-10 w-full cursor-default">
              <h1 className="text-2xl font-bold text-accentPrimary tracking-widest leading-tight font-display">NET_DEFENDER</h1>
              <p className="text-[10px] text-gray-500 tracking-widest uppercase font-mono">CLASSIFIED // NIDS</p>
            </motion.div>

            <nav className="flex flex-row md:flex-col gap-2 w-full overflow-x-auto pb-4 md:pb-0 hide-scrollbar overflow-y-visible">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`relative flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap outline-none outline-0 group w-full ${activeSection === item.id ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'}`}
                >
                  {/* The sliding background indicator */}
                  {activeSection === item.id && (
                    <motion.div
                      layoutId="active-tab"
                      className="absolute inset-0 bg-accentPrimary/15 border border-accentPrimary/30 rounded-xl"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  {/* The left accent bar */}
                  {activeSection === item.id && (
                    <motion.div
                      layoutId="active-bar"
                      className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-accentPrimary rounded-r-full shadow-[0_0_12px_rgba(255,0,0,1)]"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  
                  <div className="relative z-10 flex items-center gap-3 w-full">
                    <div className={`transition-all duration-300 ${activeSection === item.id ? 'text-accentPrimary scale-110' : 'text-gray-400'}`}>
                      {item.icon}
                    </div>
                    <span className={`font-mono tracking-wide transition-all duration-300 ${activeSection === item.id ? 'text-white font-bold tracking-wider' : ''}`}>{item.label}</span>
                    {item.id === 'alerts' && alerts.filter(a => a.status === 'new').length > 0 && (
                      <motion.span 
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="ml-auto bg-accentDanger text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow-lg"
                      >
                        {alerts.filter(a => a.status === 'new').length}
                      </motion.span>
                    )}
                  </div>
                </button>
              ))}
            </nav>
          </motion.aside>

          {/* Main Content Area */}
          <main ref={mainRef} onScroll={handleScroll} className="flex-1 p-4 md:p-6 lg:p-10 overflow-y-auto w-full relative scroll-smooth">
            <div className="max-w-7xl mx-auto h-full relative z-10 space-y-24 pb-32">
              <section id="dashboard" className="pt-8">
                <Dashboard />
              </section>
              <section id="monitor" className="pt-8">
                <LiveMonitor onAlertGenerated={handleAddAlert} />
              </section>
              <section id="analyzer" className="pt-8">
                <PacketAnalyzer onAlertGenerated={handleAddAlert} />
              </section>
              <section id="model" className="pt-8">
                <ModelInfo />
              </section>
              <section id="alerts" className="pt-8 pb-32">
                <AlertsCenter alerts={alerts} setAlerts={setAlerts} />
              </section>
            </div>
          </main>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default App;
