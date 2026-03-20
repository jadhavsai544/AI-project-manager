import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { recomputeMetrics } from '../api/client';
import { reliabilityColor, CATEGORY_CONFIG } from '../utils/helpers';
import { RefreshCw, Award } from 'lucide-react';
import Avatar from '../components/Avatar';
import toast from 'react-hot-toast';

const CATEGORIES = ['backend', 'frontend', 'design', 'infrastructure', 'research', 'testing', 'devops'];

function ReliabilityBar({ value, width = 200 }) {
  const color = reliabilityColor(value);
  const pct = Math.round(value * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width, height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%',
          background: `linear-gradient(90deg, ${color}80, ${color})`,
          borderRadius: 4, transition: 'width 1s ease'
        }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 700, color, minWidth: 38 }}>{pct}%</span>
    </div>
  );
}

function CategoryHeatmap({ member }) {
  const catStats = member.categoryStats || {};
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {CATEGORIES.map(cat => {
        const stats = catStats[cat];
        if (!stats || stats.assigned === 0) return null;
        const sr = stats.successRate;
        const color = reliabilityColor(sr);
        const catConf = CATEGORY_CONFIG[cat];
        return (
          <div key={cat} title={`${catConf?.label}: ${Math.round(sr * 100)}% (${stats.completed}/${stats.assigned} tasks)`}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '3px 8px', borderRadius: 999,
              background: `${color}18`, color, fontSize: 11, fontWeight: 600,
              border: `1px solid ${color}30`
            }}>
            {catConf?.icon} {catConf?.label}: {Math.round(sr * 100)}%
          </div>
        );
      })}
    </div>
  );
}

function MemberCard({ member, rank }) {
  const [expanded, setExpanded] = useState(false);
  const ri = member.metrics?.reliabilityIndex || 0;
  const sr = member.metrics?.successRate || 0;
  const ds = member.metrics?.delayScore || 0;
  const rankColors = ['#f59e0b', '#9ca3af', '#b45309'];
  const rankEmoji = ['🥇', '🥈', '🥉'];

  return (
    <div className="card" style={{ marginBottom: 14, transition: 'all 0.2s ease' }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Rank */}
        <div style={{
          fontSize: rank <= 3 ? 24 : 16,
          fontWeight: 800,
          color: rank <= 3 ? rankColors[rank - 1] : 'var(--text-muted)',
          width: 36, textAlign: 'center', flexShrink: 0
        }}>
          {rank <= 3 ? rankEmoji[rank - 1] : `#${rank}`}
        </div>

        <Avatar name={member.name} size="lg" />

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{member.name}</span>
            {member.badges && member.badges.length > 0 && (
              <span className="badge" style={{ background: 'linear-gradient(90deg, #eab308, #f59e0b)', color: '#fff', border: 'none' }}>
                ⭐ {member.badges[0]}
              </span>
            )}
            {member.currentWorkload >= 4 && (
              <span className="badge badge-danger">⚡ Overloaded</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{member.role}</div>
          <ReliabilityBar value={ri} width={180} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16, textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#eab308' }}>{member.points || 0}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>XP Points</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#22c55e' }}>{Math.round(sr * 100)}%</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Success Rate</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: ds > 0.2 ? '#ef4444' : 'var(--text-primary)' }}>
              {ds > 0 ? `+${Math.round(ds * 100)}%` : '—'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg Delay</div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{member.metrics?.totalAssigned || 0}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Assigned</div>
          </div>
        </div>

        <div style={{ fontSize: 16, color: 'var(--text-muted)', marginLeft: 8 }}>
          <motion.div animate={{ rotate: expanded ? 180 : 0 }}>▼</motion.div>
        </div>
      </div>

      <AnimatePresence>
      {expanded && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Detailed metrics */}
            <div>
              <div className="section-title" style={{ fontSize: 11 }}>Performance Details</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Reliability Index', val: `${Math.round(ri * 100)}%`, color: reliabilityColor(ri) },
                  { label: 'Tasks Completed', val: member.metrics?.totalCompleted || 0, color: '#22c55e' },
                  { label: 'Tasks Delayed', val: member.metrics?.totalDelayed || 0, color: '#ef4444' },
                  { label: 'Active Tasks', val: member.currentWorkload || 0, color: 'var(--text-primary)' },
                  { label: 'Avg Completion', val: member.metrics?.avgCompletionTime ? `${member.metrics.avgCompletionTime}h` : '—', color: 'var(--text-primary)' },
                ].map(({ label, val, color }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Category performance */}
            <div>
              <div className="section-title" style={{ fontSize: 11 }}>Category Performance</div>
              <CategoryHeatmap member={member} />

              {member.hindsightProfile?.strengths?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, color: '#22c55e', fontWeight: 600, marginBottom: 6 }}>✅ Strengths</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {member.hindsightProfile.strengths.map(s => (
                      <span key={s} className="badge badge-success">{CATEGORY_CONFIG[s]?.icon} {s}</span>
                    ))}
                  </div>
                </div>
              )}
              {member.hindsightProfile?.weaknesses?.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, color: '#ef4444', fontWeight: 600, marginBottom: 6 }}>⚠️ Avoid Assigning</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {member.hindsightProfile.weaknesses.map(w => (
                      <span key={w} className="badge badge-danger">{CATEGORY_CONFIG[w]?.icon} {w}</span>
                    ))}
                  </div>
                </div>
              )}
              {member.badges && member.badges.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, color: '#eab308', fontWeight: 600, marginBottom: 6 }}>🏆 Earned Badges</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {member.badges.map(b => (
                      <span key={b} className="badge" style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', borderColor: 'rgba(234, 179, 8, 0.3)' }}>
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export default function Team({ members, onRefresh }) {
  const [recomputing, setRecomputing] = useState(false);

  const handleRecompute = async () => {
    setRecomputing(true);
    try {
      await recomputeMetrics();
      await onRefresh();
      toast.success('Metrics recomputed from all task history');
    } catch {
      toast.error('Failed to recompute metrics');
    }
    setRecomputing(false);
  };

  const sorted = [...members].sort((a, b) =>
    (b.metrics?.reliabilityIndex || 0) - (a.metrics?.reliabilityIndex || 0)
  );

  const avgReliability = members.length > 0
    ? members.reduce((s, m) => s + (m.metrics?.reliabilityIndex || 0), 0) / members.length
    : 0;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">👥 Team Performance</h1>
          <p className="page-subtitle">Hindsight-powered reliability rankings — click a member to expand</p>
        </div>
        <button className="btn btn-secondary" onClick={handleRecompute} disabled={recomputing}>
          <RefreshCw size={14} /> {recomputing ? 'Recomputing…' : 'Recompute Metrics'}
        </button>
      </div>

      {/* Team Summary */}
      <div className="metric-grid" style={{ marginBottom: 28 }}>
        <div className="metric-card" style={{ borderTop: '3px solid rgba(108,99,255,0.3)' }}>
          <div className="metric-label">Team Reliability</div>
          <div className="metric-value" style={{ color: reliabilityColor(avgReliability) }}>
            {Math.round(avgReliability * 100)}%
          </div>
          <div className="metric-sub">Average index</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Top Performer</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            {sorted[0] && <><Avatar name={sorted[0].name} size="md" /><div style={{ fontSize: 14, fontWeight: 700 }}>{sorted[0]?.name}</div></>}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Most Reliable Category</div>
          <div style={{ fontSize: 20, marginTop: 8 }}>
            {(() => {
              let best = null, bestSr = 0;
              for (const m of members) {
                for (const [cat, stats] of Object.entries(m.categoryStats || {})) {
                  if (stats.assigned >= 2 && stats.successRate > bestSr) {
                    bestSr = stats.successRate;
                    best = cat;
                  }
                }
              }
              return best ? `${CATEGORY_CONFIG[best]?.icon} ${CATEGORY_CONFIG[best]?.label} (${Math.round(bestSr * 100)}%)` : '—';
            })()}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Overloaded Members</div>
          <div className="metric-value" style={{ color: members.filter(m => (m.currentWorkload || 0) >= 4).length > 0 ? '#ef4444' : '#22c55e' }}>
            {members.filter(m => (m.currentWorkload || 0) >= 4).length}
          </div>
          <div className="metric-sub">≥4 active tasks</div>
        </div>
      </div>

      {/* Member Cards */}
      <div>
        {sorted.map((m, i) => (
          <MemberCard key={m._id} member={m} rank={i + 1} />
        ))}
      </div>
    </div>
  );
}
