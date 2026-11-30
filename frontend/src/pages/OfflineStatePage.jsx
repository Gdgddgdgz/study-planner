import { Link } from 'react-router-dom';
import icons from '../components/icons';

const { WifiOff, RefreshCw, Home } = icons;

export default function OfflineStatePage() {
  return (
    <div className="auth-container">
      <div className="card" style={{ textAlign: 'center', maxWidth: '440px', width: '100%', padding: '36px 28px' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-lg)',
            margin: '0 auto 20px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
          }}
        >
          <WifiOff />
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '10px' }}>
          You&apos;re offline
        </h1>

        <p className="text-sm text-secondary" style={{ lineHeight: 1.65, marginBottom: '22px' }}>
          StudyFlow cannot reach the server right now. Reconnect to the internet to sync tasks, subjects, notes, and focus sessions.
        </p>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-full)',
            padding: '7px 14px',
            marginBottom: '24px',
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-red)' }} />
          <span className="text-xs text-secondary font-semibold">No network connection</span>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
            <RefreshCw /> Retry Connection
          </button>
          <Link to="/dashboard" className="btn btn-primary">
            <Home /> Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
