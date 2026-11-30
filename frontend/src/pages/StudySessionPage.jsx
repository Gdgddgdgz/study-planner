import { useState, useEffect, useRef, useCallback } from 'react';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useSessions, useSessionStats, useCreateSession } from '../hooks/useSessions';
import { useSubjects } from '../hooks/useSubjects';

const { Play, Pause, RotateCcw, SkipForward, Target, Check, Coffee, Flame, Lightbulb } = icons;

const presets = [
  { label: '25m', minutes: 25, description: 'Pomodoro' },
  { label: '50m', minutes: 50, description: 'Deep Work' },
  { label: '90m', minutes: 90, description: 'Flow State' },
];

const defaultSubjects = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry'];

export default function StudySessionPage() {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('study');
  const [selectedSubject, setSelectedSubject] = useState('Computer Science');
  const [goal, setGoal] = useState('Complete study session');
  const intervalRef = useRef(null);

  const { data: userSubjects = [] } = useSubjects();
  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const { data: stats = {} } = useSessionStats();
  const { mutate: createSession } = useCreateSession();

  const subjectsList =
    userSubjects.length > 0 ? userSubjects.map((s) => s.name) : defaultSubjects;

  const total = presets[selectedPreset].minutes * 60;
  const progress = Math.min(Math.max(((total - seconds) / total) * 100, 0), 100);
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  const handleSessionCompleted = useCallback(() => {
    const durationMinutes = presets[selectedPreset].minutes;
    createSession({
      subject: selectedSubject,
      goal,
      duration: durationMinutes,
      phase,
    });
  }, [createSession, selectedPreset, selectedSubject, goal, phase]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            handleSessionCompleted();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, handleSessionCompleted]);

  const reset = () => {
    setRunning(false);
    setSeconds(presets[selectedPreset].minutes * 60);
  };

  const selectPreset = (i) => {
    setSelectedPreset(i);
    setSeconds(presets[i].minutes * 60);
    setRunning(false);
  };

  const handleSkipOrFinish = () => {
    setRunning(false);
    handleSessionCompleted();
    reset();
  };

  const circumference = 2 * Math.PI * 110;
  const offset = circumference - (progress / 100) * circumference;
  const ringStroke = phase === 'study' ? 'var(--accent-primary)' : 'var(--accent-teal)';

  return (
    <AppLayout title="Study Session">
      <div className="study-session-grid">
        {/* Main Timer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Phase Toggle */}
          <div className="filter-row" role="group" aria-label="Session phase">
            {[
              { id: 'study', label: 'Study', Icon: Target },
              { id: 'break', label: 'Break', Icon: Coffee },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`filter-chip ${phase === id ? 'active' : ''}`}
                style={{ fontSize: '13px', padding: '8px 18px' }}
                onClick={() => {
                  setPhase(id);
                  setRunning(false);
                }}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {/* Timer Circle */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 24px' }}>
            <div style={{ position: 'relative', width: '260px', height: '260px', marginBottom: '28px' }}>
              <svg width="260" height="260" style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }} aria-hidden="true">
                <circle cx="130" cy="130" r="110" fill="none" stroke="var(--bg-secondary)" strokeWidth="8" />
                <circle
                  cx="130"
                  cy="130"
                  r="110"
                  fill="none"
                  stroke={ringStroke}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="timer-display" aria-live="polite">
                  {mins}:{secs}
                </div>
                <div
                  className="text-sm text-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontWeight: 500 }}
                >
                  {phase === 'study' ? <Target size={14} /> : <Coffee size={14} />}
                  <span>{phase === 'study' ? 'Focus Time' : 'Break Time'}</span>
                </div>
              </div>
            </div>

            {/* Preset Pills */}
            <div className="filter-row" style={{ marginBottom: '28px', justifyContent: 'center' }} role="group" aria-label="Timer duration presets">
              {presets.map((p, i) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(i)}
                  className={`filter-chip ${selectedPreset === i ? 'active' : ''}`}
                  style={{ padding: '8px 18px', fontWeight: 600 }}
                >
                  {p.label} · {p.description}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={reset}
                title="Reset timer"
                aria-label="Reset timer"
                className="icon-btn"
                style={{ width: '44px', height: '44px' }}
              >
                <RotateCcw />
              </button>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                aria-label={running ? 'Pause timer' : 'Start timer'}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  border: 'none',
                  cursor: 'pointer',
                  background: 'var(--accent-primary)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                {running ? <Pause /> : <Play />}
              </button>
              <button
                type="button"
                onClick={handleSkipOrFinish}
                title="Complete and save session"
                aria-label="Complete and save session"
                className="icon-btn"
                style={{ width: '44px', height: '44px' }}
              >
                <SkipForward />
              </button>
            </div>
          </div>

          {/* Session Goal */}
          <div className="card">
            <div className="section-header">
              <h2 className="section-title">Session Goal</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="session-goal-input">
                  Goal
                </label>
                <input
                  id="session-goal-input"
                  className="form-input"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="What do you want to accomplish?"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="session-subject-select">
                  Subject
                </label>
                <select
                  id="session-subject-select"
                  className="form-input form-select"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  {subjectsList.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Session Stats */}
          <div className="card">
            <h2 className="section-title" style={{ marginBottom: '14px' }}>
              Today&apos;s Progress
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[
                { label: 'Sessions', value: stats.sessionCount ?? 0 },
                { label: 'Focus Time', value: stats.focusTime || '0m' },
                { label: 'Break Time', value: stats.breakTime || '0m' },
                { label: 'Streak', value: stats.streak ?? '0d', isStreak: true },
              ].map((s) => (
                <div
                  key={s.label}
                  style={{
                    background: 'var(--bg-primary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    padding: '12px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      color: 'var(--accent-primary)',
                      fontVariantNumeric: 'tabular-nums',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {s.isStreak && <Flame size={16} />}
                    <span>{s.value}</span>
                  </div>
                  <div className="text-xs text-muted">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Sessions */}
          <div className="card">
            <h2 className="section-title" style={{ marginBottom: '12px' }}>
              Recent Sessions
            </h2>
            {sessionsLoading ? (
              <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                Loading sessions...
              </div>
            ) : sessions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No sessions yet. Start the timer to record your first focus block.
              </div>
            ) : (
              sessions.slice(0, 5).map((s, i) => (
                <div
                  key={s.id || i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 0',
                    borderBottom: i < Math.min(sessions.length, 5) - 1 ? '1px solid var(--border-light)' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: 'var(--accent-green-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-green)',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={12} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.subject}
                    </div>
                    <div className="text-xs text-muted">{s.date || 'Recent'}</div>
                  </div>
                  <span className="badge badge-purple">{s.durationText || `${s.duration}m`}</span>
                </div>
              ))
            )}
          </div>

          {/* Tip */}
          <div className="card" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-border)' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                marginBottom: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Lightbulb size={14} />
              <span>Study Tip</span>
            </div>
            <p className="text-sm text-secondary">
              Take short breaks between focus blocks so recall stays sharp across longer study sessions.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
