import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import icons from './icons';
import { useAuth } from '../context/AuthContext';

const { LayoutDashboard, CheckSquare, Book, Folder, Timer, BookOpen, LogOut } = icons;

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: Book, label: 'Subjects', path: '/subjects' },
  { icon: Folder, label: 'Notes', path: '/notes' },
  { icon: Timer, label: 'Study Session', path: '/study-session' },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <BookOpen size={20} strokeWidth={2.2} />
          </div>
          <span className="logo-text">StudyFlow</span>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Workspace</span>
          {navItems.map(({ icon: Icon, label, path, badge }) => (
            <Link
              key={path}
              to={path}
              className={`nav-item ${location.pathname === path ? 'active' : ''}`}
              onClick={handleNavClick}
              aria-current={location.pathname === path ? 'page' : undefined}
            >
              <Icon />
              <span>{label}</span>
              {badge && <span className="nav-badge">{badge}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar-row">
            <div className="avatar" aria-hidden="true">
              {getInitials(user?.username)}
            </div>
            <div className="user-meta">
              <div className="user-name">{user?.username || 'Student'}</div>
              <div className="user-email">{user?.email || 'Signed in'}</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
