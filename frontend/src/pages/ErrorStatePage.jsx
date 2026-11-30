import { Link } from 'react-router-dom';
import icons from '../components/icons';

const { AlertTriangle, RefreshCw, Home } = icons;

export default function ErrorStatePage() {
  return (
    <div className="auth-container">
      <div className="card" style={{ textAlign: 'center', maxWidth: '440px', width: '100%', padding: '36px 28px' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-lg)',
            margin: '0 auto 20px',
            background: 'var(--accent-red-soft)',
            border: '1px solid rgba(185, 28, 28, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-red)',
          }}
        >
          <AlertTriangle />
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '10px' }}>
          Something went wrong
        </h1>

        <p className="text-sm text-secondary" style={{ lineHeight: 1.65, marginBottom: '24px' }}>
          The page could not be loaded because an unexpected error occurred. Try reloading the page or returning to your dashboard.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => window.location.reload()}>
            <RefreshCw /> Try Again
          </button>
          <Link to="/dashboard" className="btn btn-primary">
            <Home /> Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
