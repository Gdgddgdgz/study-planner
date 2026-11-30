import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useTasks, useToggleTask } from '../hooks/useTasks';
import { useSubjects } from '../hooks/useSubjects';

const { Check, Calendar, Search, X, Folder } = icons;

const priorityColors = { high: 'badge-red', medium: 'badge-amber', low: 'badge-gray' };

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightMatch({ text, query }) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  return text.split(regex).map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={i}
        style={{
          background: 'var(--accent-soft)',
          color: 'var(--accent-primary)',
          borderRadius: '3px',
          padding: '0 2px',
        }}
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeType, setActiveType] = useState('All');

  const { data: tasks = [], isLoading: loadingTasks } = useTasks('All', 'All');
  const { data: subjects = [], isLoading: loadingSubjects } = useSubjects();
  const toggleTaskMutation = useToggleTask();

  const normalizedQuery = query.trim().toLowerCase();

  const matchedTasks = useMemo(() => {
    if (!normalizedQuery) return tasks;
    return tasks.filter(
      (t) =>
        t.title?.toLowerCase().includes(normalizedQuery) ||
        t.subject?.toLowerCase().includes(normalizedQuery)
    );
  }, [tasks, normalizedQuery]);

  const matchedSubjects = useMemo(() => {
    if (!normalizedQuery) return subjects;
    return subjects.filter(
      (s) =>
        s.name?.toLowerCase().includes(normalizedQuery) ||
        s.description?.toLowerCase().includes(normalizedQuery)
    );
  }, [subjects, normalizedQuery]);

  const showTasks = activeType === 'All' || activeType === 'Tasks';
  const showSubjects = activeType === 'All' || activeType === 'Subjects';
  const totalCount =
    (showTasks ? matchedTasks.length : 0) + (showSubjects ? matchedSubjects.length : 0);

  const handleQueryChange = (val) => {
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const isLoading = loadingTasks || loadingSubjects;

  return (
    <AppLayout title="Search">
      <div
        className="card mb-24"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 16px',
        }}
      >
        <Search />
        <input
          type="search"
          aria-label="Search tasks and subjects"
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            flex: 1,
            color: 'var(--text-primary)',
            fontSize: '15px',
            fontFamily: 'inherit',
          }}
          placeholder="Search tasks, subjects, or descriptions..."
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="icon-btn icon-btn-subtle"
            onClick={() => handleQueryChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div className="text-sm text-secondary">
          {isLoading ? (
            'Searching...'
          ) : (
            <>
              Showing <strong style={{ color: 'var(--text-primary)' }}>{totalCount}</strong>{' '}
              {totalCount === 1 ? 'result' : 'results'}
              {query.trim() ? ` for "${query.trim()}"` : ''}
            </>
          )}
        </div>

        <div className="filter-row">
          {['All', 'Tasks', 'Subjects'].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-chip ${activeType === type ? 'active' : ''}`}
              onClick={() => setActiveType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          Loading workspace items...
        </div>
      ) : totalCount === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <Search />
          </div>
          <div className="empty-title">No matching items</div>
          <div className="empty-text">
            Try a different keyword or browse your tasks and subjects directly.
          </div>
          <div className="flex gap-12">
            <Link to="/tasks" className="btn btn-secondary btn-sm">
              Browse Tasks
            </Link>
            <Link to="/subjects" className="btn btn-primary btn-sm">
              Browse Subjects
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-16">
          {showTasks && matchedTasks.length > 0 && (
            <div className="card" style={{ padding: '12px 22px' }}>
              <div className="nav-section-label" style={{ padding: '6px 0' }}>
                Tasks ({matchedTasks.length})
              </div>
              {matchedTasks.map((task) => (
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
                    <div className={`task-title ${task.done ? 'done' : ''}`}>
                      <HighlightMatch text={task.title} query={query} />
                    </div>
                    <div className="task-meta">
                      {task.due && (
                        <span className="task-meta-item">
                          <Calendar /> {task.due}
                        </span>
                      )}
                      {task.subject && (
                        <span className="task-meta-item" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                          {task.subject}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={`badge ${priorityColors[task.priority] || 'badge-gray'}`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}

          {showSubjects && matchedSubjects.length > 0 && (
            <div className="card" style={{ padding: '16px 22px' }}>
              <div className="nav-section-label" style={{ padding: '0 0 10px' }}>
                Subjects ({matchedSubjects.length})
              </div>
              <div className="subjects-grid">
                {matchedSubjects.map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/notes?subjectId=${sub.id}`}
                    className="subject-card"
                    style={{ textDecoration: 'none', color: 'inherit', padding: '16px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: sub.color || 'var(--accent-primary)',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 700, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <HighlightMatch text={sub.name} query={query} />
                        </span>
                      </div>
                      <Folder size={15} color={sub.color || 'var(--accent-primary)'} />
                    </div>
                    {sub.description && (
                      <p className="text-xs text-secondary mt-8">
                        <HighlightMatch text={sub.description} query={query} />
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
