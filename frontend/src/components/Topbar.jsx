import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import icons from './icons';
import { useDashboard } from '../hooks/useDashboard';

const { Search, Bell, Plus, Menu, Calendar } = icons;

export default function Topbar({ title, onAddClick, onMenuClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const urlQuery = location.pathname === '/search' ? new URLSearchParams(location.search).get('q') || '' : '';
  const [draftQuery, setDraftQuery] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef(null);

  const searchValue = draftQuery !== null ? draftQuery : urlQuery;

  const { data: dashboardData } = useDashboard();
  const upcomingTasks = dashboardData?.upcomingTasks || [];
  const dueTodayCount = dashboardData?.dueTodayCount ?? 0;

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [notifOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    setDraftQuery(null);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="hamburger-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="topbar-right" ref={popoverRef}>
        <form className="search-bar" onSubmit={handleSearchSubmit} role="search">
          <Search />
          <input
            type="search"
            aria-label="Search tasks and subjects"
            placeholder="Search tasks, subjects..."
            value={searchValue}
            onChange={(e) => setDraftQuery(e.target.value)}
          />
        </form>

        <button
          type="button"
          className="icon-btn"
          style={{ position: 'relative' }}
          onClick={() => setNotifOpen((open) => !open)}
          aria-label={dueTodayCount > 0 ? `${dueTodayCount} pending tasks` : 'Task reminders'}
          aria-expanded={notifOpen}
        >
          <Bell />
          {dueTodayCount > 0 && <span className="notif-dot" aria-hidden="true" />}
        </button>

        {notifOpen && (
          <div className="topbar-popover" role="region" aria-label="Pending task reminders">
            <div className="section-header" style={{ marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700 }}>Upcoming Tasks</span>
              <Link
                to="/tasks"
                onClick={() => setNotifOpen(false)}
                style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}
              >
                View all
              </Link>
            </div>
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-secondary">No pending tasks right now.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {upcomingTasks.slice(0, 4).map((task) => (
                  <Link
                    key={task.id}
                    to="/tasks"
                    onClick={() => setNotifOpen(false)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-primary)',
                      textDecoration: 'none',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>{task.title}</span>
                    <span className="task-meta-item">
                      {task.subject}
                      {task.due ? (
                        <>
                          <span>•</span>
                          <Calendar /> {task.due}
                        </>
                      ) : null}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {onAddClick && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onAddClick}>
            <Plus size={14} /> <span className="btn-add-label">Add New</span>
          </button>
        )}
      </div>
    </header>
  );
}
