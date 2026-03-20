import { useState, useEffect } from 'react';
import { X, Zap, Sparkles } from 'lucide-react';
import { getTaskRecommendations, sendChatMessage } from '../api/client';
import { CATEGORY_CONFIG, PRIORITY_CONFIG } from '../utils/helpers';
import Avatar from './Avatar';
import toast from 'react-hot-toast';

const CATEGORIES = Object.entries(CATEGORY_CONFIG).map(([v, c]) => ({ value: v, label: c.label }));
const PRIORITIES = Object.entries(PRIORITY_CONFIG).map(([v, c]) => ({ value: v, label: c.label }));
const SIZES = [{ value: 'small', label: 'Small (≤4h)' }, { value: 'medium', label: 'Medium (5–12h)' }, { value: 'large', label: 'Large (13h+)' }];
const STATUSES = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'delayed', label: 'Delayed' },
];

export default function TaskModal({ task, members, onSave, onClose }) {
  const isEdit = !!task?._id;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    category: task?.category || 'backend',
    priority: task?.priority || 'medium',
    size: task?.size || 'medium',
    status: task?.status || 'todo',
    estimatedHours: task?.estimatedHours || 8,
    actualHours: task?.actualHours || '',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    assignedTo: task?.assignedTo?._id || task?.assignedTo || '',
  });

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRec, setLoadingRec] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatingBreakdown, setGeneratingBreakdown] = useState(false);

  const up = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleAIBreakdown = async () => {
    if (!form.title) {
      toast.error('Please enter a title first to generate a breakdown.');
      return;
    }
    setGeneratingBreakdown(true);
    try {
      const res = await sendChatMessage(`Create a very short checklist breakdown (3-4 items max) for a project task titled "${form.title}" (Category: ${form.category}). Format as markdown checkboxes like "- [ ] step 1". Only output the checklist.`);
      up('description', (form.description ? form.description + '\n\n' : '') + res.reply);
      toast.success('Task breakdown attached!');
    } catch {
      toast.error('Failed to generate breakdown.');
    } finally {
      setGeneratingBreakdown(false);
    }
  };

  const fetchRecommendations = async () => {
    if (!form.category) return;
    setLoadingRec(true);
    try {
      const recs = await getTaskRecommendations({ category: form.category, size: form.size });
      setRecommendations(recs);
    } catch { /* ignore */ }
    setLoadingRec(false);
  };

  useEffect(() => {
    if (!isEdit) fetchRecommendations();
  }, [form.category, form.size]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const data = { ...form };
    if (!data.dueDate) delete data.dueDate;
    if (!data.actualHours) delete data.actualHours;
    if (!data.assignedTo) delete data.assignedTo;
    await onSave(data);
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <h2 style={{ fontSize: 18 }}>{isEdit ? '✏️ Edit Task' : '➕ New Task'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                className="form-input"
                required
                value={form.title}
                onChange={e => up('title', e.target.value)}
                placeholder="What needs to be done?"
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Description</label>
                <button 
                  type="button" 
                  onClick={handleAIBreakdown} 
                  disabled={generatingBreakdown}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: 4, 
                    fontSize: 11, padding: '4px 8px', borderRadius: 4, 
                    background: 'rgba(108, 99, 255, 0.2)', color: 'var(--brand)', border: '1px solid rgba(108, 99, 255, 0.4)', cursor: 'pointer', transition: 'all 0.2s' 
                  }}
                >
                  <Sparkles size={12} /> {generatingBreakdown ? 'Generating...' : 'AI Breakdown'}
                </button>
              </div>
              <textarea
                className="form-textarea"
                rows={2}
                value={form.description}
                onChange={e => up('description', e.target.value)}
                placeholder="Optional details..."
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => up('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e => up('priority', e.target.value)}>
                  {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Size</label>
                <select className="form-select" value={form.size} onChange={e => up('size', e.target.value)}>
                  {SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => up('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Est. Hours</label>
                <input className="form-input" type="number" min="1" value={form.estimatedHours} onChange={e => up('estimatedHours', +e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={form.dueDate} onChange={e => up('dueDate', e.target.value)} />
              </div>
            </div>

            {/* Assignment Section */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Assign To
                {!isEdit && <span style={{ color: 'var(--accent-light)', fontSize: 11 }}>— AI recommendations below ↓</span>}
              </label>
              <select className="form-select" value={form.assignedTo} onChange={e => up('assignedTo', e.target.value)}>
                <option value="">Unassigned</option>
                {members.map(m => (
                  <option key={m._id} value={m._id}>{m.name} — {Math.round((m.metrics?.reliabilityIndex || 0) * 100)}% reliable</option>
                ))}
              </select>
            </div>

            {/* AI Recommendations Panel */}
            {!isEdit && recommendations.length > 0 && (
              <div style={{
                background: 'var(--accent-subtle)',
                border: '1px solid rgba(108,99,255,0.2)',
                borderRadius: 'var(--radius)',
                padding: 14
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <Zap size={14} color="var(--accent-light)" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-light)' }}>
                    AI Assignment Recommendations
                  </span>
                </div>
                {loadingRec ? (
                  <div className="skeleton" style={{ height: 40, borderRadius: 8 }} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {recommendations.slice(0, 3).map((r, i) => (
                      <button
                        key={r.memberId}
                        type="button"
                        onClick={() => up('assignedTo', r.memberId)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          background: form.assignedTo === r.memberId ? 'rgba(108,99,255,0.2)' : 'var(--bg-card)',
                          border: `1px solid ${form.assignedTo === r.memberId ? 'rgba(108,99,255,0.5)' : 'var(--border)'}`,
                          borderRadius: 8, padding: '8px 12px', cursor: 'pointer', textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span style={{ fontSize: 18, minWidth: 20 }}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}
                        </span>
                        <Avatar name={r.name} size="sm" />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{r.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {r.reasons.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: i === 0 ? '#22c55e' : 'var(--text-muted)' }}>
                          {Math.round(r.score)}pts
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
