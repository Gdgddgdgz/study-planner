import { useState } from 'react';
import { Link } from 'react-router-dom';
import icons from '../components/icons';

const { ArrowRight, Check, BookOpen, Book, Folder, Timer } = icons;

const steps = [
  {
    step: 1,
    Icon: Book,
    title: 'Organize Your Subjects',
    subtitle: 'Group coursework by class',
    description:
      'Create subjects with distinct colors and weekly hour targets so your tasks, progress, and notes stay organized in one place.',
    features: ['Custom subject colors and weekly targets', 'Track hours logged per subject', 'Filter tasks by course'],
  },
  {
    step: 2,
    Icon: Folder,
    title: 'Manage Tasks & Topic Notes',
    subtitle: 'Keep deadlines and files together',
    description:
      'Break assignments into prioritized tasks and organize lecture slides, PDFs, and study summaries inside topic folders.',
    features: ['Priority and status task filtering', 'Topic folders inside each subject', 'Upload PDFs, images, and text notes'],
  },
  {
    step: 3,
    Icon: Timer,
    title: 'Focus with Timed Sessions',
    subtitle: 'Structured study and break blocks',
    description:
      'Run 25m, 50m, or 90m focus blocks linked to a subject and goal, and keep a record of your daily study sessions.',
    features: ['25m, 50m, and 90m timer presets', 'Study and break phase tracking', 'Automatic session history'],
  },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const StepIcon = step.Icon;
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="onboarding-container">
      <div className="onboarding-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
          <div className="logo-icon">
            <BookOpen size={20} strokeWidth={2.2} />
          </div>
          <span className="logo-text">StudyFlow</span>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {steps.map((s, i) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStep(i)}
              style={{
                display: 'flex',
                gap: '14px',
                alignItems: 'flex-start',
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid transparent',
                background: i === currentStep ? 'var(--accent-soft)' : 'transparent',
                cursor: 'pointer',
                fontFamily: 'inherit',
                opacity: i <= currentStep ? 1 : 0.65,
              }}
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: i < currentStep ? 'var(--accent-green)' : i === currentStep ? 'var(--accent-primary)' : 'var(--bg-primary)',
                  border: `1.5px solid ${i < currentStep ? 'var(--accent-green)' : i === currentStep ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  color: i <= currentStep ? '#ffffff' : 'var(--text-muted)',
                }}
              >
                {i < currentStep ? <Check size={12} /> : i + 1}
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: i === currentStep ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {s.title}
                </div>
                <div className="text-xs text-muted">{s.subtitle}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="text-xs text-muted" style={{ marginTop: '24px' }}>
          Step {currentStep + 1} of {steps.length}
        </div>
      </div>

      <div className="onboarding-content">
        <div style={{ maxWidth: '520px', width: '100%', textAlign: 'center' }}>
          <div
            style={{
              width: '84px',
              height: '84px',
              borderRadius: 'var(--radius-xl)',
              margin: '0 auto 28px',
              background: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              color: 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <StepIcon size={34} />
          </div>

          <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px', lineHeight: 1.2 }}>
            {step.title}
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--accent-primary)', fontWeight: 600, marginBottom: '16px' }}>
            {step.subtitle}
          </p>
          <p className="text-secondary" style={{ fontSize: '15px', lineHeight: 1.65, marginBottom: '28px' }}>
            {step.description}
          </p>

          {step.features && (
            <div
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '32px',
                textAlign: 'left',
                padding: '18px 22px',
              }}
            >
              {step.features.map((f) => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: 'var(--accent-green-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-green)',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={10} />
                  </div>
                  <span className="text-sm">{f}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            {currentStep > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minWidth: '100px' }}
                onClick={() => setCurrentStep((s) => s - 1)}
              >
                Back
              </button>
            )}
            {isLast ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg" style={{ minWidth: '180px' }}>
                Open Dashboard <ArrowRight />
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ minWidth: '180px' }}
                onClick={() => setCurrentStep((s) => s + 1)}
              >
                Next <ArrowRight />
              </button>
            )}
          </div>

          <div className="step-indicator" style={{ justifyContent: 'center', marginTop: '28px' }}>
            {steps.map((s, i) => (
              <button
                key={s.step}
                type="button"
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                className={`step-dot ${i === currentStep ? 'active' : i < currentStep ? 'done' : ''}`}
                onClick={() => setCurrentStep(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
