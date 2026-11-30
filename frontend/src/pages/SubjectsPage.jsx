import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useSubjects, useCreateSubject, useDeleteSubject } from '../hooks/useSubjects';

const { Plus, Edit, Trash, X, Clock, Folder, Book } = icons;

export default function SubjectsPage() {
  const [showModal, setShowModal] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', color: '#2563eb', icon: '', description: '' });

  const colorOptions = ['#2563eb', '#15803d', '#0f766e', '#b45309', '#be185d', '#4338ca', '#b91c1c', '#0369a1'];

  const { data: subjects = [], isLoading } = useSubjects();
  const createSubjectMutation = useCreateSubject();
  const deleteSubjectMutation = useDeleteSubject();

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const handleCreateSubject = (e) => {
    e.preventDefault();
    if (!newSubject.name.trim()) return;

    createSubjectMutation.mutate(newSubject, {
      onSuccess: () => {
        setShowModal(false);
        setNewSubject({ name: '', color: '#2563eb', icon: '', description: '' });
      },
    });
  };

  const handleDeleteSubject = (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    deleteSubjectMutation.mutate(id);
  };

  const totalTasks = subjects.reduce((a, s) => a + (s.tasks || 0), 0);
  const totalHours = subjects.reduce((a, s) => a + parseFloat(s.hours || 0), 0).toFixed(1);
  const avgProgress =
    subjects.length > 0
      ? Math.round(subjects.reduce((a, s) => a + (s.progress || 0), 0) / subjects.length)
      : 0;

  return (
    <>
      <AppLayout title="Subjects" onAddClick={() => setShowModal(true)}>
        {/* Overview */}
        <div className="stat-grid">
          {[
            { label: 'Total Subjects', value: subjects.length },
            { label: 'Total Hours', value: `${totalHours}h` },
            { label: 'Total Tasks', value: totalTasks },
            { label: 'Avg. Progress', value: `${avgProgress}%` },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <span className="stat-label">{s.label}</span>
              <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Subjects Grid */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            Loading subjects...
          </div>
        ) : (
          <div className="subjects-grid">
            {subjects.map((sub) => {
              const color = sub.color || '#2563eb';
              return (
                <div key={sub.id} className="subject-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: 'var(--radius-sm)',
                          background: `${color}16`,
                          border: `1px solid ${color}33`,
                          color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontSize: '18px',
                        }}
                      >
                        {sub.icon && !/^[\u{1F300}-\u{1FAFF}]/u.test(sub.icon) ? sub.icon : <Book />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {sub.name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {sub.description || 'No description'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                      <Link
                        to={`/subjects/edit/${sub.id}`}
                        className="icon-btn icon-btn-subtle"
                        aria-label={`Edit ${sub.name}`}
                        title="Edit subject"
                      >
                        <Edit />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn icon-btn-subtle icon-btn-danger"
                        onClick={() => handleDeleteSubject(sub.id)}
                        aria-label={`Delete ${sub.name}`}
                        title="Delete subject"
                      >
                        <Trash />
                      </button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span className="text-xs text-secondary font-semibold">Progress</span>
                      <span style={{ fontSize: '12px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {sub.progress || 0}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${sub.progress || 0}%`,
                          background: color,
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', fontVariantNumeric: 'tabular-nums' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <span className="text-xs text-secondary">
                        <strong style={{ color: 'var(--text-primary)' }}>{sub.completed || 0}</strong>/{sub.tasks || 0} tasks
                      </span>
                      <span className="text-xs text-secondary">
                        <strong style={{ color: 'var(--text-primary)' }}>{sub.hours || 0}h</strong>
                      </span>
                    </div>
                    <span className="task-meta-item">
                      <Clock /> {sub.lastStudied || 'Recently'}
                    </span>
                  </div>

                  {/* Open Topic Folders & Notes Link */}
                  <Link
                    to={`/notes?subjectId=${sub.id}`}
                    className="btn btn-secondary btn-sm btn-full"
                    style={{ marginTop: 'auto' }}
                  >
                    <Folder size={14} color={color} />
                    <span>Topic Folders & Notes</span>
                  </Link>
                </div>
              );
            })}

            {/* Add Subject Card */}
            <button
              type="button"
              className="subject-add-card"
              onClick={() => setShowModal(true)}
            >
              <Plus size={22} />
              <span>Add Subject</span>
            </button>
          </div>
        )}
      </AppLayout>

      {/* Add Subject Modal */}
      {showModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="card modal-card" role="dialog" aria-modal="true" aria-labelledby="add-subject-title">
            <div className="section-header" style={{ marginBottom: '20px' }}>
              <h3 id="add-subject-title" style={{ fontSize: '18px', fontWeight: 700 }}>
                Add New Subject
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
            <form onSubmit={handleCreateSubject} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="subject-name-input">
                  Subject Name
                </label>
                <input
                  id="subject-name-input"
                  className="form-input"
                  placeholder="e.g., Computer Science"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="subject-desc-input">
                  Description
                </label>
                <input
                  id="subject-desc-input"
                  className="form-input"
                  placeholder="Brief description of topics covered"
                  value={newSubject.description}
                  onChange={(e) => setNewSubject((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              {/* Color Picker */}
              <div className="form-group">
                <span className="form-label">Subject Color</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {colorOptions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`swatch-btn ${newSubject.color === c ? 'selected' : ''}`}
                      onClick={() => setNewSubject((p) => ({ ...p, color: c }))}
                      style={{ background: c }}
                      aria-label={`Select color ${c}`}
                      aria-pressed={newSubject.color === c}
                    />
                  ))}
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
                  disabled={createSubjectMutation.isPending}
                >
                  {createSubjectMutation.isPending ? 'Adding...' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
