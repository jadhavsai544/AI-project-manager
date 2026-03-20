import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import './index.css';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Board from './pages/Board';
import Insights from './pages/Insights';
import Team from './pages/Team';
import Meetings from './pages/Meetings';
import Chatbot from './components/Chatbot';
import CalendarView from './pages/CalendarView';
import Collab from './pages/Collab';
import VoiceCommander from './components/VoiceCommander';

import { getTasks, getTeam } from './api/client';

function AnimatedRoutes({ tasks, members, refreshAll, refreshMembers }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Dashboard tasks={tasks} members={members} /></PageWrapper>} />
        <Route path="/board" element={<PageWrapper><Board tasks={tasks} members={members} onRefresh={refreshAll} /></PageWrapper>} />
        <Route path="/insights" element={<PageWrapper><Insights /></PageWrapper>} />
        <Route path="/team" element={<PageWrapper><Team members={members} onRefresh={refreshMembers} /></PageWrapper>} />
        <Route path="/meetings" element={<PageWrapper><Meetings /></PageWrapper>} />
        <Route path="/calendar" element={<PageWrapper><CalendarView tasks={tasks} /></PageWrapper>} />
        <Route path="/collab" element={<PageWrapper><Collab /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.3 }}
      style={{ height: '100%' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
      
      // Smart Alerting for High Risk Tasks
      const highRisk = data.filter(t => t.riskScore >= 70 && t.status !== 'done');
      if (highRisk.length > 0) {
        setTimeout(() => {
          toast(`Attention: ${highRisk.length} High Risk tasks detected!`, { icon: '⚠️', duration: 5000 });
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    }
  };

  const refreshMembers = async () => {
    try {
      const data = await getTeam();
      setMembers(data);
    } catch (err) {
      console.error('Failed to load team:', err);
    }
  };

  const refreshAll = async () => {
    await Promise.all([refreshTasks(), refreshMembers()]);
  };

  useEffect(() => {
    Promise.all([refreshTasks(), refreshMembers()])
      .then(() => {
        setTimeout(() => toast('Welcome back to Hindsight Student PM! 🎓', { id: 'welcome', duration: 4000 }), 500);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="skeleton" style={{ height: 40, width: 300, borderRadius: 8 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12 }} />
                ))}
              </div>
            </div>
          ) : (
            <AnimatedRoutes 
              tasks={tasks} 
              members={members} 
              refreshAll={refreshAll} 
              refreshMembers={refreshMembers} 
            />
          )}
        </main>
      </div>
      <Chatbot />
      <VoiceCommander />
    </BrowserRouter>
  );
}
