import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useTasks, useToggleTask } from '../hooks/useTasks';

const { Award, Plus, Check, Calendar } = icons;

export default function AllTasksCompletedPage() {
  const { data: completedTasks = [], isLoading } = useTasks('Completed', 'All');
  const toggleTaskMutation = useToggleTask();

  return (
    <AppLayout title="Completed Tasks">
      <div
        className="card mb-24"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-green-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-green)',
              flexShrink: 0,
            }}
          >
            <Award />
          </div>
          <div>
            <h2 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '4px' }}>
              Completed Tasks Archive
            </h2>
            <p className="text-sm text-secondary">
              Review finished coursework or reopen a task if it needs follow-up.
            </p>
          </div>
        </div>
        <Link to="/tasks" className="btn btn-primary">
          <Plus size={14} /> Manage Tasks
        </Link>
      </div>

      <div className="card">
        <div className="section-header">
          <h3 className="section-title">Completed Tasks</h3>
          <span className="badge badge-green">
            {completedTasks.length} {completedTasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
            Loading completed tasks...
          </div>
        ) : completedTasks.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <div className="empty-title">No completed tasks yet</div>
            <div className="empty-text">
              Tasks you check off will appear here for reference.
            </div>
            <Link to="/tasks" className="btn btn-secondary btn-sm">
              Go to Tasks
            </Link>
          </div>
        ) : (
          completedTasks.map((task) => (
            <div key={task.id} className="task-item">
              <button
                type="button"
                className="task-checkbox done"
                onClick={() => toggleTaskMutation.mutate(task.id)}
                aria-label={`Reopen "${task.title}"`}
                aria-pressed="true"
              >
                <Check size={11} />
              </button>
              <div className="task-info">
                <div className="task-title done">{task.title}</div>
                <div className="task-meta">
                  {task.due && (
                    <span className="task-meta-item">
                      <Calendar /> {task.due}
                    </span>
                  )}
                  {task.subject && (
                    <span className="text-xs text-secondary font-semibold">{task.subject}</span>
                  )}
                </div>
              </div>
              <span className="badge badge-green">Done</span>
            </div>
          ))
        )}
      </div>
    </AppLayout>
  );
}
