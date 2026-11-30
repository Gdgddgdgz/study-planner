import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useDashboard } from '../hooks/useDashboard';
import { useToggleTask } from '../hooks/useTasks';
import { useAuth } from '../context/AuthContext';

const { Target, Timer, BookOpen, CheckSquare, Plus, ChevronRight, Check, Calendar, Zap } = icons;

const priorityColors = { high: 'badge-red', medium: 'badge-amber', low: 'badge-gray' };

const iconMap = {
  'Study Hours': Timer,
  'Tasks Done': CheckSquare,
  Subjects: BookOpen,
  Streak: Zap,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboard();
  const toggleTaskMutation = useToggleTask();

  const greeting = data?.greeting || `Welcome back, ${user?.username || 'Student'}`;
  const statsList = data?.stats || [
    { label: 'Study Hours', value: '0.0', color: 'purple', change: '+0h today', up: true },
    { label: 'Tasks Done', value: '0', color: 'green', change: '0 total', up: true },
    { label: 'Subjects', value: '0', color: 'teal', change: 'Active', up: null },
    { label: 'Streak', value: '0d', color: 'amber', change: 'Start today', up: true },
  ];
  const upcomingTasks = data?.upcomingTasks || [];
  const subjectProgress = data?.subjectProgress || [];
  const weeklyActivity = data?.weeklyActivity || [
    { day: 'Mon', height: 25, isToday: false },
    { day: 'Tue', height: 25, isToday: false },
    { day: 'Wed', height: 25, isToday: false },
    { day: 'Thu', height: 25, isToday: true },
    { day: 'Fri', height: 25, isToday: false },
    { day: 'Sat', height: 25, isToday: false },
    { day: 'Sun', height: 25, isToday: false },
  ];
  const dueTodayCount = data?.dueTodayCount ?? 0;

  return (
    <AppLayout title="Dashboard">
      <div
        className="card mb-24"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {greeting}
          </h2>
          <p className="text-sm text-secondary">
            You have{' '}
            <strong style={{ color: 'var(--accent-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {dueTodayCount} {dueTodayCount === 1 ? 'pending task' : 'pending tasks'}
            </strong>
            . {dueTodayCount === 0 ? 'All caught up for now.' : 'Pick a task or start a focus block.'}
          </p>
        </div>
        <Link to="/study-session" className="btn btn-primary">
          <Timer /> Start Session
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="stat-grid">
        {statsList.map(({ label, value, color, change, up }) => {
          const Icon = iconMap[label] || Target;
          return (
            <div key={label} className="stat-card">
              <div className="stat-card-top">
                <span className="stat-label">{label}</span>
                <div className={`stat-icon ${color}`}>
                  <Icon />
                </div>
              </div>
              <div className="stat-value">{isLoading ? '—' : value}</div>
              {change && (
                <div className={`stat-change ${up ? 'up' : ''}`}>
                  {up ? '↑ ' : ''}
                  {change}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        {/* Upcoming Tasks */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Upcoming Tasks</h3>
            <Link
              to="/tasks"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--accent-primary)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View all <ChevronRight />
            </Link>
          </div>

          {isLoading ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading tasks...
            </div>
          ) : upcomingTasks.length === 0 ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p className="text-sm text-secondary mb-12">No upcoming tasks.</p>
              <Link to="/tasks" className="btn btn-secondary btn-sm">
                <Plus size={13} /> Add your first task
              </Link>
            </div>
          ) : (
            upcomingTasks.map((task) => (
              <div key={task.id} className="task-item">
                <button
                  type="button"
                  className={`task-checkbox ${task.done ? 'done' : ''}`}
                  onClick={() => toggleTaskMutation.mutate(task.id)}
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
                    <span className="task-meta-item" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {task.subject}
                    </span>
                  </div>
                </div>
                <span className={`badge ${priorityColors[task.priority] || 'badge-gray'}`}>
                  {task.priority}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Subject Progress */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Subject Progress</h3>
            <Link
              to="/subjects"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--accent-primary)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              Manage <ChevronRight />
            </Link>
          </div>

          {isLoading ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading subjects...
            </div>
          ) : subjectProgress.length === 0 ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p className="text-sm text-secondary mb-12">No subjects added yet.</p>
              <Link to="/subjects" className="btn btn-secondary btn-sm">
                <Plus size={13} /> Add Subject
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {subjectProgress.map((sub) => (
                <div key={sub.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          borderRadius: '50%',
                          background: sub.color || 'var(--accent-primary)',
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {sub.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sub.hours}</span>
                      <span style={{ fontSize: '13px', fontWeight: 700 }}>{sub.progress}%</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${sub.progress}%`,
                        background: sub.color || 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weekly Overview */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="section-header">
            <h3 className="section-title">Weekly Study Activity</h3>
            <span className="badge badge-gray">This Week</span>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', height: '112px' }}>
            {weeklyActivity.map((item) => (
              <div key={item.day} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                <div
                  style={{
                    width: '100%',
                    height: `${Math.max(item.height, 8)}%`,
                    background: item.isToday ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                    borderRadius: '6px 6px 2px 2px',
                    border: `1px solid ${item.isToday ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                    transition: 'height 0.25s ease',
                  }}
                  title={`${item.minutes || 0} minutes studied`}
                />
                <span
                  style={{
                    fontSize: '12px',
                    color: item.isToday ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontWeight: item.isToday ? 700 : 500,
                  }}
                >
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
