import { useEffect, useState } from 'react';
import { getDashboard, getInsights, getRisks, sendChatMessage } from '../api/client';
import { STATUS_CONFIG, CATEGORY_CONFIG, reliabilityColor, fmtDate } from '../utils/helpers';
import { Zap, TrendingUp, AlertTriangle, CheckCircle, Clock, Users, Target, CalendarHeart } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import Avatar from '../components/Avatar';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';

// ... MetricCard and HealthRing omitted for brevity ...

function MetricCard({ label, value, sub, color, icon }) {
  return (
    <div className="metric-card" style={{ borderTop: `3px solid ${color}20` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="metric-label">{label}</span>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div className="metric-value" style={{ color }}>{value}</div>
      {sub && <div className="metric-sub">{sub}</div>}
    </div>
  );
}

function HealthRing({ health }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (health / 100) * circ;
  const color = health >= 70 ? '#22c55e' : health >= 45 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={r}
          fill="none" stroke={color} strokeWidth="12"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dasharray 1.2s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center'
      }}>
        <div style={{ fontSize: 28, fontWeight: 800, color }}>{health}%</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Health</div>
      </div>
    </div>
  );
}

export default function Dashboard({ tasks = [], members = [] }) {
  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState([]);
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Advanced MVP Features
  const [focusMode, setFocusMode] = useState(false);
  const [dailyPlan, setDailyPlan] = useState('');
  const [generatingPlan, setGeneratingPlan] = useState(false);

  useEffect(() => {
    Promise.all([getDashboard(), getInsights(), getRisks()])
      .then(([d, ins, ris]) => {
        setSummary(d.summary);
        setInsights(ins.slice(0, 3));
        setRisks(ris.slice(0, 4));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    try {
      const res = await sendChatMessage("Generate a very short, bulleted 'Daily Action Plan' (3 steps max) prioritizing the most high-risk or delayed tasks in our current active project context. Be highly encouraging like a good coach.");
      setDailyPlan(res.reply);
      toast.success('Daily plan generated successfully!');
    } catch {
      toast.error('Failed to generate daily plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="skeleton" style={{ height: 40, width: 300 }} />
      <div className="metric-grid">
        {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
      </div>
    </div>
  );

  const s = summary || {};
  const displayedRisks = focusMode ? risks.filter(r => r.riskScore >= 60).slice(0, 2) : risks;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🚀 Project Dashboard</h1>
          <p className="page-subtitle">Real-time project health powered by Hindsight Engine</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button 
            onClick={() => setFocusMode(!focusMode)} 
            className={`btn ${focusMode ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.3s' }}
          >
            <Target size={16} /> {focusMode ? 'Focus Mode: ON' : 'Focus Mode'}
          </button>
          <button 
            onClick={handleGeneratePlan} 
            className="btn btn-secondary"
            disabled={generatingPlan}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <CalendarHeart size={16} color="#ec4899" /> {generatingPlan ? 'Drafting...' : 'Daily Plan'}
          </button>
        </div>
      </div>
      
      {dailyPlan && (
        <div className="card" style={{ marginBottom: 24, background: 'rgba(236, 72, 153, 0.05)', borderLeft: '4px solid #ec4899' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ec4899', fontWeight: 700, marginBottom: 8 }}>
            <CalendarHeart size={18} /> ✨ Your AI Daily Plan
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-primary)' }}>
            <ReactMarkdown>{dailyPlan}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Project Health + Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24, marginBottom: 28 }}>
        {/* Health Ring */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <HealthRing health={s.projectHealth || 0} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Project Health</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.projectHealth >= 70 ? 'On Track' : s.projectHealth >= 45 ? 'At Risk' : 'Critical'}</div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="metric-grid">
          <MetricCard label="Total Tasks" value={s.totalTasks || 0} icon="📋" color="var(--text-primary)" sub={`${s.inProgressTasks || 0} in progress`} />
          <MetricCard label="Completed" value={s.doneTasks || 0} color="#22c55e" icon="✅" sub={`${s.totalTasks ? Math.round((s.doneTasks / s.totalTasks) * 100) : 0}% of total`} />
          <MetricCard label="Delayed" value={s.delayedTasks || 0} color="#ef4444" icon="⏰" sub="Needs attention" />
          <MetricCard label="High Risk" value={s.highRiskTasks || 0} color="#f59e0b" icon="⚠️" sub="Risk score ≥60" />
          <MetricCard label="Team Size" value={s.totalMembers || 0} color="#3b82f6" icon="👥" sub="Active members" />
          <MetricCard
            label="Team Reliability"
            value={`${Math.round((s.avgTeamReliability || 0) * 100)}%`}
            color={reliabilityColor(s.avgTeamReliability || 0)}
            icon="🎯"
            sub="Average index"
          />
        </div>
      </div>

      {/* Two-column: Insights + Risk tasks */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Top AI Insights */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Zap size={16} color="var(--accent-light)" />
            <span className="section-title" style={{ marginBottom: 0 }}>Top AI Insights</span>
          </div>
          {insights.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🧠</div>
              <div className="empty-state-text">No insights yet — add some task history</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {insights.map((ins, i) => (
                <div
                  key={ins.id || i}
                  className={`insight-card ${ins.severity}`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span style={{ fontSize: 24 }}>{ins.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div className="insight-title">{ins.title}</div>
                      <div className="insight-message">{ins.message}</div>
                      <div className="insight-recommendation">💡 {ins.recommendation}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* High-Risk Tasks */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <AlertTriangle size={16} color="#f59e0b" />
            <span className="section-title" style={{ marginBottom: 0 }}>High Risk Tasks</span>
          </div>
          {displayedRisks.length === 0 ? (
            <div className="card empty-state">
              <CheckCircle size={32} color="var(--success)" />
              <div>No high-risk tasks — great job!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {displayedRisks.map((task, i) => (
                <div key={task._id} className="card card-sm" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{task.title}</div>
                      <RiskBadge score={task.riskScore} showBar />
                      {task.riskReasons?.[0] && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                          ⚡ {task.riskReasons[0]}
                        </div>
                      )}
                    </div>
                    {task.assignedTo && <Avatar name={task.assignedTo.name} size="sm" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Team Snapshot */}
      {members.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Users size={16} color="var(--text-muted)" />
            <span className="section-title" style={{ marginBottom: 0 }}>Team Snapshot</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {members.slice(0, 5).sort((a, b) => (b.metrics?.reliabilityIndex || 0) - (a.metrics?.reliabilityIndex || 0)).map((m, i) => {
              const ri = m.metrics?.reliabilityIndex || 0;
              const color = reliabilityColor(ri);
              return (
                <div key={m._id} className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar name={m.name} size="md" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{m.role}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${ri * 100}%`, background: color }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 30 }}>{Math.round(ri * 100)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
