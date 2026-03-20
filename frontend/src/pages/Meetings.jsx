import { useState, useEffect } from 'react';
import { getMeetings, createMeeting, createMeetingTasks, deleteMeeting } from '../api/client';
import { Plus, Trash2, ChevronDown, ChevronUp, Zap, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const SAMPLE_TRANSCRIPT = `PM: Good morning everyone. Let's plan this sprint.
Alice: We need to finish the payment flow. I'll take the backend integration.
Bob: I can handle the frontend checkout UI. Should take about 12 hours.
PM: We also need to set up staging environment.
Charlie: I'll handle the DevOps setup for staging. Docker and CI/CD.
PM: Decided: We'll use Stripe for payments. Launch target is end of sprint.
Alice: Also need to add webhook handling for payment confirmations.
Bob: And I'll add loading states and error handling to the UI.
PM: Agreed — all critical tasks must be done by Friday.`;

function MeetingCard({ meeting, onCreateTasks, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [creating, setCreating] = useState(false);

  const statusColors = {
    pending: '#5c5c8a',
    summarized: '#3b82f6',
    'tasks-created': '#22c55e'
  };

  const handleCreateTasks = async () => {
    setCreating(true);
    try {
      const result = await createMeetingTasks(meeting._id);
      toast.success(`Created ${result.created.length} tasks from meeting`);
      onCreateTasks();
    } catch {
      toast.error('Failed to create tasks');
    }
    setCreating(false);
  };

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
        onClick={() => setExpanded(e => !e)}
      >
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: 'var(--accent-subtle)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, flexShrink: 0
        }}>📝</div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{meeting.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {new Date(meeting.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 600,
              padding: '2px 8px', borderRadius: 999,
              background: `${statusColors[meeting.status]}20`,
              color: statusColors[meeting.status]
            }}>
              {meeting.status === 'tasks-created' ? '✅ Tasks Created' : meeting.status === 'summarized' ? '🤖 Summarized' : '⏳ Pending'}
            </span>
            {meeting.participants?.length > 0 && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                👥 {meeting.participants.join(', ')}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {meeting.status === 'summarized' && (
            <button
              className="btn btn-sm btn-primary"
              onClick={(e) => { e.stopPropagation(); handleCreateTasks(); }}
              disabled={creating}
            >
              <Zap size={12} /> {creating ? 'Creating…' : 'Create Tasks'}
            </button>
          )}
          <button
            className="btn btn-icon btn-ghost"
            style={{ color: 'var(--danger)', padding: 6 }}
            onClick={(e) => { e.stopPropagation(); onDelete(meeting._id); }}
          >
            <Trash2 size={14} />
          </button>
          {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--border)', animation: 'slide-up 0.2s ease' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

            {/* Summary & Decisions */}
            <div>
              {meeting.summary && (
                <div style={{ marginBottom: 16 }}>
                  <div className="section-title" style={{ fontSize: 11 }}>AI Summary</div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{meeting.summary}</p>
                </div>
              )}
              {meeting.decisions?.length > 0 && (
                <div>
                  <div className="section-title" style={{ fontSize: 11 }}>Key Decisions</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {meeting.decisions.map((d, i) => (
                      <div key={i} style={{
                        display: 'flex', alignItems: 'flex-start', gap: 8,
                        background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.15)',
                        borderRadius: 8, padding: '8px 12px'
                      }}>
                        <CheckCircle size={14} color="var(--success)" style={{ marginTop: 1, flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Extracted Tasks */}
            {meeting.extractedTasks?.length > 0 && (
              <div>
                <div className="section-title" style={{ fontSize: 11 }}>Extracted Tasks ({meeting.extractedTasks.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {meeting.extractedTasks.map((t, i) => (
                    <div key={i} style={{
                      background: 'var(--bg-elevated)', borderRadius: 8,
                      padding: '10px 12px', border: '1px solid var(--border)'
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{t.title}</div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {t.assignee && <span className="badge badge-accent">👤 {t.assignee}</span>}
                        {t.priority && <span className={`badge badge-${t.priority === 'critical' || t.priority === 'high' ? 'danger' : 'neutral'}`}>{t.priority}</span>}
                        {t.category && <span className="badge badge-info">{t.category}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transcript preview */}
            {meeting.transcript && (
              <div style={{ gridColumn: '1 / -1' }}>
                <details>
                  <summary style={{ fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    📄 Original Transcript
                  </summary>
                  <div style={{
                    marginTop: 10,
                    background: 'var(--bg-input)', borderRadius: 8, padding: 14,
                    fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.7
                  }}>
                    {meeting.transcript}
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    participants: '',
    transcript: '',
  });

  const load = async () => {
    try {
      const data = await getMeetings();
      setMeetings(data);
    } catch {
      toast.error('Failed to load meetings');
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createMeeting({
        title: form.title,
        participants: form.participants.split(',').map(p => p.trim()).filter(Boolean),
        transcript: form.transcript,
      });
      toast.success('Meeting created & AI summarization started…');
      setShowForm(false);
      setForm({ title: '', participants: '', transcript: '' });
      await load();
    } catch {
      toast.error('Failed to create meeting');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this meeting?')) return;
    try {
      await deleteMeeting(id);
      toast.success('Meeting deleted');
      await load();
    } catch {
      toast.error('Failed to delete meeting');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">📝 Meetings</h1>
          <p className="page-subtitle">Paste your meeting transcript — AI extracts decisions and tasks automatically</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(f => !f)}>
          <Plus size={16} /> {showForm ? 'Cancel' : 'New Meeting'}
        </button>
      </div>

      {/* New Meeting Form */}
      {showForm && (
        <div className="card glow" style={{ marginBottom: 24, animation: 'slide-up 0.2s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ fontSize: 20 }}>🤖</span>
            <div>
              <div style={{ fontWeight: 700 }}>AI Meeting Summarizer</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Paste your transcript and the AI will extract decisions, action items, and tasks
              </div>
            </div>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Meeting Title *</label>
                <input
                  className="form-input" required
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Sprint Planning – Week 5"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Participants (comma-separated)</label>
                <input
                  className="form-input"
                  value={form.participants}
                  onChange={e => setForm(f => ({ ...f, participants: e.target.value }))}
                  placeholder="Alice, Bob, Charlie"
                />
              </div>
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <label className="form-label" style={{ margin: 0 }}>Meeting Transcript *</label>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setForm(f => ({ ...f, transcript: SAMPLE_TRANSCRIPT }))}
                  style={{ fontSize: 11 }}
                >
                  📋 Load sample
                </button>
              </div>
              <textarea
                className="form-textarea"
                required
                rows={8}
                value={form.transcript}
                onChange={e => setForm(f => ({ ...f, transcript: e.target.value }))}
                placeholder="Paste your meeting transcript here...&#10;&#10;PM: We need to deploy the auth system by Friday...&#10;Alice: I'll handle the backend. Should take 8 hours.&#10;Bob: I'll do the frontend integration.&#10;PM: Decided — use JWT tokens."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ minWidth: 160 }}>
                {saving ? '🤖 Summarizing…' : '🚀 Summarize & Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Meeting List */}
      {meetings.length === 0 ? (
        <div className="card empty-state" style={{ minHeight: 200 }}>
          <div className="empty-state-icon">📝</div>
          <div>No meetings yet. Create your first one above!</div>
        </div>
      ) : (
        meetings.map(m => (
          <MeetingCard
            key={m._id}
            meeting={m}
            onCreateTasks={load}
            onDelete={handleDelete}
          />
        ))
      )}
    </div>
  );
}
