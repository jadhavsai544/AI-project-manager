import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react';
import { 
  format, startOfWeek, endOfWeek, eachDayOfInterval, 
  startOfMonth, endOfMonth, isSameMonth, isSameDay, 
  addMonths, subMonths, isToday 
} from 'date-fns';

const categoryColors = {
  backend: '#3b82f6',
  frontend: '#8b5cf6',
  design: '#ec4899',
  infrastructure: '#64748b',
  research: '#14b8a6',
  testing: '#f59e0b',
  devops: '#6366f1'
};

export default function CalendarView({ tasks }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStarts: 0 }); // Sunday
  const endDate = endOfWeek(monthEnd, { weekStarts: 0 });
  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Filter out cancelled tasks or just show active/completed
  const calendarTasks = tasks.filter(t => t.dueDate || t.completedAt);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4 }}
    >
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="page-title"><CalIcon size={24} style={{ display: 'inline', marginRight: 8, color: 'var(--brand)' }} /> Smart Calendar</h1>
          <p className="page-subtitle">Track project deadlines and team milestones.</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--bg-card)', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: 4 }}
          >
            <ChevronLeft size={20} />
          </button>
          <div style={{ fontWeight: 700, fontSize: 16, width: 140, textAlign: 'center' }}>
            {format(currentDate, dateFormat)}
          </div>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', padding: 4 }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {/* Days Header */}
        <div style={{ 
          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', 
          background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' 
        }}>
          {weekDays.map(d => (
            <div key={d} style={{ padding: '12px 0', textAlign: 'center', fontWeight: 600, fontSize: 13, color: 'var(--text-muted)' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div style={{ 
          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', 
          gridAutoRows: 'minmax(120px, auto)' 
        }}>
          {days.map((day, i) => {
            const isCurMonth = isSameMonth(day, monthStart);
            const isTod = isToday(day);
            const dayTasks = calendarTasks.filter(t => 
              (t.dueDate && isSameDay(new Date(t.dueDate), day)) || 
              (t.completedAt && isSameDay(new Date(t.completedAt), day))
            );

            return (
              <div 
                key={day.toString()} 
                style={{ 
                  borderRight: (i + 1) % 7 === 0 ? 'none' : '1px solid var(--border)',
                  borderBottom: i >= days.length - 7 ? 'none' : '1px solid var(--border)',
                  padding: 8,
                  background: isTod ? 'rgba(99, 102, 241, 0.05)' : (!isCurMonth ? 'rgba(0,0,0,0.2)' : 'transparent'),
                  opacity: !isCurMonth ? 0.5 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div style={{ 
                  textAlign: 'right', fontSize: 13, fontWeight: 600, 
                  color: isTod ? 'var(--brand)' : 'var(--text-muted)',
                  marginBottom: 4 
                }}>
                  {format(day, 'd')}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                  {dayTasks.map(t => {
                    const isDone = t.status === 'done';
                    const color = categoryColors[t.category] || 'var(--brand)';
                    return (
                      <div 
                        key={t._id} 
                        style={{
                          background: isDone ? `${color}20` : `${color}40`,
                          borderLeft: `3px solid ${color}`,
                          padding: '4px 6px',
                          borderRadius: '0 4px 4px 0',
                          fontSize: 11,
                          fontWeight: 500,
                          lineHeight: 1.2,
                          color: isDone ? 'var(--text-muted)' : 'white',
                          textDecoration: isDone ? 'line-through' : 'none',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          transition: 'transform 0.1s ease',
                        }}
                        title={t.title}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        {t.title}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
