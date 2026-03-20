import { useEffect, useState } from 'react';
import { getInsights, getBeforeAfter, getTrends } from '../api/client';
import { RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';

function InsightCard({ insight, delay = 0 }) {
  return (
    <div
      className={`insight-card ${insight.severity}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{ fontSize: 32, lineHeight: 1 }}>{insight.icon}</div>
        <div style={{ flex: 1 }}>
          <div className="insight-title">{insight.title}</div>
          <div className="insight-message">{insight.message}</div>
          {insight.evidence && (
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10
            }}>
              {insight.evidence.sampleSize && (
                <span className="badge badge-neutral">📊 {insight.evidence.sampleSize} tasks analyzed</span>
              )}
              {insight.evidence.avgDriftPct && (
                <span className="badge badge-warning">📅 +{insight.evidence.avgDriftPct}% avg overrun</span>
              )}
              {insight.evidence.total && (
                <span className="badge badge-neutral">🎯 {insight.evidence.total} tasks sampled</span>
              )}
              {insight.evidence.delayed && (
                <span className="badge badge-danger">⏰ {insight.evidence.delayed} delayed</span>
              )}
            </div>
          )}
          <div className="insight-recommendation">💡 {insight.recommendation}</div>
        </div>
      </div>
    </div>
  );
}

function BeforeAfterSection({ data }) {
  if (!data) return null;
  const { before, after, learningDelta } = data;

  return (
    <div className="card glow" style={{ marginTop: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <span style={{ fontSize: 24 }}>🔄</span>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Before vs After Hindsight Learning</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>How the system learned and improved decisions over time</div>
        </div>
      </div>

      {learningDelta?.successRateImprovement > 0 && (
        <div style={{
          background: 'rgba(34,197,94,0.08)',
          border: '1px solid rgba(34,197,94,0.2)',
          borderRadius: 10,
          padding: '12px 16px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}>
          <TrendingUp size={20} color="var(--success)" />
          <div>
            <span style={{ fontWeight: 700, color: 'var(--success)', fontSize: 16 }}>
              +{learningDelta.successRateImprovement}% success rate improvement
            </span>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{learningDelta.keyInsight}</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 60px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Before */}
        <div className="before-card card-sm card">
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              ❌ Before
            </div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{before.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{before.description}</div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444' }}>{before.successRate}%</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Success Rate</div>
            </div>
          </div>

          {before.assignments?.slice(0, 3).map((a, i) => (
            <div key={i} style={{
              background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)',
              borderRadius: 8, padding: '8px 12px', marginBottom: 8
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{a.task}</div>
              <div style={{ fontSize: 11, color: '#ef4444' }}>→ {a.outcome}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{a.reason}</div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 48, gap: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            LEARNS
          </div>
          <div style={{ width: 1, flex: 1, background: 'var(--border)' }} />
          <div style={{ fontSize: 20 }}>🧠</div>
          <div style={{ width: 1, flex: 1, background: 'var(--border)' }} />
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            ADAPTS
          </div>
        </div>

        {/* After */}
        <div className="after-card card-sm card">
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              ✅ After
            </div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{after.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{after.description}</div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#22c55e' }}>{after.successRate}%</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Success Rate</div>
            </div>
          </div>

          {after.assignments?.slice(0, 3).map((a, i) => (
            <div key={i} style={{
              background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)',
              borderRadius: 8, padding: '8px 12px', marginBottom: 8
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{a.task}</div>
              <div style={{ fontSize: 11, color: '#22c55e' }}>→ {a.outcome}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{a.reason}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Insights() {
  const [insights, setInsights] = useState([]);
  const [beforeAfter, setBeforeAfter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [ins, ba] = await Promise.all([getInsights(), getBeforeAfter()]);
      setInsights(ins);
      setBeforeAfter(ba);
    } catch (err) {
      toast.error('Failed to load insights');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    toast.success('Insights refreshed');
  };

  const bySeverity = {
    critical: insights.filter(i => i.severity === 'critical'),
    warning: insights.filter(i => i.severity === 'warning'),
    insight: insights.filter(i => i.severity === 'insight'),
    positive: insights.filter(i => i.severity === 'positive'),
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">🧠 AI Insights</h1>
          <p className="page-subtitle">Behavioral patterns detected by the Hindsight Memory Engine</p>
        </div>
        <button className="btn btn-secondary" onClick={refresh} disabled={refreshing}>
          <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 120 }} />)}
        </div>
      ) : (
        <>
          {/* Summary bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
            {[
              { key: 'critical', label: 'Critical', color: '#ef4444', icon: '🚨' },
              { key: 'warning', label: 'Warnings', color: '#f59e0b', icon: '⚠️' },
              { key: 'insight', label: 'Insights', color: '#6c63ff', icon: '💡' },
              { key: 'positive', label: 'Positive', color: '#22c55e', icon: '⭐' },
            ].map(({ key, label, color, icon }) => (
              <div key={key} className="card card-sm" style={{ textAlign: 'center', borderTop: `3px solid ${color}30` }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color }}>{bySeverity[key]?.length || 0}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Grouped insights */}
          {bySeverity.critical.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="section-title">🚨 Critical Issues</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bySeverity.critical.map((ins, i) => <InsightCard key={ins.id || i} insight={ins} delay={i * 0.05} />)}
              </div>
            </div>
          )}

          {bySeverity.warning.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="section-title">⚠️ Warnings</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bySeverity.warning.map((ins, i) => <InsightCard key={ins.id || i} insight={ins} delay={i * 0.05} />)}
              </div>
            </div>
          )}

          {bySeverity.insight.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="section-title">💡 Behavioral Insights</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bySeverity.insight.map((ins, i) => <InsightCard key={ins.id || i} insight={ins} delay={i * 0.05} />)}
              </div>
            </div>
          )}

          {bySeverity.positive.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="section-title">⭐ Positive Signals</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bySeverity.positive.map((ins, i) => <InsightCard key={ins.id || i} insight={ins} delay={i * 0.05} />)}
              </div>
            </div>
          )}

          {insights.length === 0 && (
            <div className="card empty-state" style={{ minHeight: 200 }}>
              <div className="empty-state-icon">🧠</div>
              <div>Not enough data yet. Complete a few tasks to start seeing patterns.</div>
            </div>
          )}

          <BeforeAfterSection data={beforeAfter} />
        </>
      )}
    </div>
  );
}
