import { useState, useEffect } from 'react';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useTasks, useCreateTask, useToggleTask, useDeleteTask } from '../hooks/useTasks';
import { useSubjects } from '../hooks/useSubjects';

const { Check, Calendar, Trash, Plus, X, CheckCircle } = icons;

const subjectColors = {
  'Computer Science': '#2563eb',
  Physics: '#0f766e',
  Mathematics: '#15803d',
  Chemistry: '#b45309',
};

const priorityColors = { high: 'badge-red', medium: 'badge-amber', low: 'badge-gray' };
const filters = ['All', 'Pending', 'Completed', 'High Priority'];

export default function TasksPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeSubject, setActiveSubject] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', subject: 'Computer Science', due: '', priority: 'medium' });

  const { data: tasks = [], isLoading } = useTasks(activeFilter, activeSubject);
  const { data: userSubjects = [] } = useSubjects();
  const createTaskMutation = useCreateTask();
  const toggleTaskMutation = useToggleTask();
  const deleteTaskMutation = useDeleteTask();

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const subjectsList = [
    'All',
    ...new Set(userSubjects.map((s) => s.name).concat(['Computer Science', 'Physics', 'Mathematics', 'Chemistry'])),
  ];

  const handleToggle = (id) => {
    toggleTaskMutation.mutate(id);
  };

  const handleDelete = (id) => {
    deleteTaskMutation.mutate(id);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    createTaskMutation.mutate(newTask, {
      onSuccess: () => {
        setShowModal(false);
        setNewTask({ title: '', subject: 'Computer Science', due: '', priority: 'medium' });
      },
    });
  };

  const pending = tasks.filter((t) => !t.done).length;
  const completed = tasks.filter((t) => t.done).length;

  return (
    <>
      <AppLayout title="Tasks" onAddClick={() => setShowModal(true)}>
        {/* Quick Stats */}
        <div className="stat-grid-3">
          {[
            { label: 'Shown Tasks', value: tasks.length, color: 'var(--accent-primary)' },
            { label: 'Pending', value: pending, color: 'var(--accent-amber)' },
            { label: 'Completed', value: completed, color: 'var(--accent-green)' },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <span className="stat-label">{s.label}</span>
              <div className="stat-value" style={{ color: s.color }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div className="filter-row" role="group" aria-label="Task status filter">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-chip ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="filter-row" role="group" aria-label="Subject filter">
            {subjectsList.map((s) => (
              <button
                key={s}
                type="button"
                className={`filter-chip ${activeSubject === s ? 'active' : ''}`}
                onClick={() => setActiveSubject(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        <div className="card" style={{ padding: '8px 22px' }}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <CheckCircle size={26} />
              </div>
              <div className="empty-title">No matching tasks</div>
              <div className="empty-text">
                No tasks match your current filters. Switch filters or add a new task to stay on schedule.
              </div>
              <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
                <Plus size={16} /> Add New Task
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="task-item" style={{ padding: '14px 0' }}>
                <button
                  type="button"
                  className={`task-checkbox ${task.done ? 'done' : ''}`}
                  onClick={() => handleToggle(task.id)}
                  aria-label={task.done ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
                  aria-pressed={!!task.done}
                >
                  {task.done && <Check size={11} />}
                </button>
                <div className="task-info">
                  <div className={`task-title ${task.done ? 'done' : ''}`}>{task.title}</div>
                  <div className="task-meta">
                    {task.due && (
                      <span className="task-meta-item">
                        <Calendar /> {task.due}
                      </span>
                    )}
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '12px',
                        color: subjectColors[task.subject] || 'var(--text-secondary)',
                        fontWeight: 600,
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          background: subjectColors[task.subject] || 'var(--accent-primary)',
                          display: 'inline-block',
                        }}
                      />
                      {task.subject}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className={`badge ${priorityColors[task.priority] || 'badge-gray'}`}>
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    className="icon-btn icon-btn-subtle icon-btn-danger"
                    onClick={() => handleDelete(task.id)}
                    aria-label={`Delete task "${task.title}"`}
                    title="Delete task"
                  >
                    <Trash />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </AppLayout>

      {/* Add Task Modal */}
      {showModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="card modal-card" role="dialog" aria-modal="true" aria-labelledby="add-task-title">
            <div className="section-header" style={{ marginBottom: '20px' }}>
              <h3 id="add-task-title" style={{ fontSize: '18px', fontWeight: 700 }}>
                Add New Task
              </h3>
              <button
                type="button"
                className="icon-btn icon-btn-subtle"
                onClick={() => setShowModal(false)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-title-input">
                  Task Title
                </label>
                <input
                  id="task-title-input"
                  className="form-input"
                  placeholder="e.g., Complete Assignment 3"
                  value={newTask.title}
                  onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-subject-select">
                  Subject
                </label>
                <select
                  id="task-subject-select"
                  className="form-input form-select"
                  value={newTask.subject}
                  onChange={(e) => setNewTask((p) => ({ ...p, subject: e.target.value }))}
                >
                  {subjectsList
                    .filter((s) => s !== 'All')
                    .map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-due-input">
                    Due Date
                  </label>
                  <input
                    id="task-due-input"
                    type="date"
                    className="form-input"
                    value={newTask.due}
                    onChange={(e) => setNewTask((p) => ({ ...p, due: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-priority-select">
                    Priority
                  </label>
                  <select
                    id="task-priority-select"
                    className="form-input form-select"
                    value={newTask.priority}
                    onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={createTaskMutation.isPending}
                >
                  {createTaskMutation.isPending ? 'Adding...' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
