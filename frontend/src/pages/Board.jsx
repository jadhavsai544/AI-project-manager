import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Edit2, Trash2, Clock, Tag } from 'lucide-react';
import { updateTask, deleteTask, createTask } from '../api/client';
import { STATUS_CONFIG, CATEGORY_CONFIG, PRIORITY_CONFIG, fmtDate } from '../utils/helpers';
import Avatar from '../components/Avatar';
import RiskBadge from '../components/RiskBadge';
import TaskModal from '../components/TaskModal';
import toast from 'react-hot-toast';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: '#5c5c8a' },
  { id: 'in-progress', label: 'In Progress', color: '#3b82f6' },
  { id: 'done', label: 'Done', color: '#22c55e' },
  { id: 'delayed', label: 'Delayed', color: '#ef4444' },
];

function TaskCard({ task, index, onEdit, onDelete }) {
  const cat = CATEGORY_CONFIG[task.category] || {};
  const pri = PRIORITY_CONFIG[task.priority] || {};

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="task-card"
          style={{
            ...provided.draggableProps.style,
            opacity: snapshot.isDragging ? 0.9 : 1,
            boxShadow: snapshot.isDragging ? '0 12px 32px rgba(0,0,0,0.5)' : undefined,
          }}
        >
          {/* Risk badge at top if risky */}
          {task.riskScore >= 30 && (
            <div style={{ marginBottom: 8 }}>
              <RiskBadge score={task.riskScore} />
            </div>
          )}

          <div className="task-card-title">{task.title}</div>

          <div className="task-card-meta">
            <span style={{
              fontSize: 11, fontWeight: 600,
              padding: '2px 7px', borderRadius: 999,
              background: `${cat.color}20`, color: cat.color
            }}>
              {cat.icon} {cat.label}
            </span>
            <span style={{
              fontSize: 11, fontWeight: 600,
              padding: '2px 7px', borderRadius: 999,
              background: 'rgba(255,255,255,0.04)', color: pri.color || 'var(--text-muted)'
            }}>
              {task.priority}
            </span>
            {task.size === 'large' && (
              <span style={{ fontSize: 11, color: '#f59e0b' }}>⚠ Large</span>
            )}
          </div>

          <div className="task-card-footer">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {task.assignedTo ? (
                <Avatar name={task.assignedTo.name} size="sm" />
              ) : (
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--bg-elevated)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, color: 'var(--text-muted)'
                }}>?</div>
              )}
              {task.dueDate && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  <Clock size={10} style={{ marginRight: 2 }} />
                  {fmtDate(task.dueDate)}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                className="btn btn-icon btn-ghost"
                style={{ padding: 4 }}
                onClick={() => onEdit(task)}
                title="Edit task"
              >
                <Edit2 size={13} />
              </button>
              <button
                className="btn btn-icon btn-ghost"
                style={{ padding: 4, color: 'var(--danger)' }}
                onClick={() => onDelete(task._id)}
                title="Delete task"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}

export default function Board({ tasks, members, onRefresh }) {
  const [modal, setModal] = useState(null); // null | 'new' | task object

  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter(t => t.status === col.id);
    return acc;
  }, {});

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    const task = tasks.find(t => t._id === draggableId);
    if (!task || task.status === newStatus) return;
    try {
      await updateTask(draggableId, {
        status: newStatus,
        ...(newStatus === 'done' ? { actualHours: task.actualHours || task.estimatedHours } : {})
      });
      toast.success(`Task moved to ${STATUS_CONFIG[newStatus]?.label}`);
      onRefresh();
    } catch {
      toast.error('Failed to update task status');
    }
  };

  const handleSave = async (data) => {
    try {
      if (modal?._id) {
        await updateTask(modal._id, data);
        toast.success('Task updated');
      } else {
        await createTask(data);
        toast.success('Task created');
      }
      setModal(null);
      onRefresh();
    } catch (err) {
      toast.error('Failed to save task');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
      onRefresh();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">🎯 Kanban Board</h1>
          <p className="page-subtitle">Drag tasks between columns — risk scores update automatically</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}>
          <Plus size={16} /> New Task
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="kanban-board">
          {COLUMNS.map((col) => (
            <Droppable droppableId={col.id} key={col.id}>
              {(provided, snapshot) => (
                <div
                  className="kanban-column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    background: snapshot.isDraggingOver
                      ? `linear-gradient(135deg, ${col.color}10, var(--bg-secondary))`
                      : undefined,
                    borderColor: snapshot.isDraggingOver ? col.color + '40' : undefined,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div className="kanban-col-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }} />
                      <span className="kanban-col-title" style={{ color: col.color }}>{col.label}</span>
                    </div>
                    <span className="col-count">{tasksByStatus[col.id]?.length || 0}</span>
                  </div>

                  {tasksByStatus[col.id]?.length === 0 ? (
                    <div className="empty-state" style={{ padding: '24px 12px', fontSize: 12 }}>
                      <div style={{ fontSize: 28 }}>📋</div>
                      <div>No tasks here</div>
                    </div>
                  ) : (
                    tasksByStatus[col.id].map((task, index) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        index={index}
                        onEdit={setModal}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {modal !== null && (
        <TaskModal
          task={modal._id ? modal : null}
          members={members}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
