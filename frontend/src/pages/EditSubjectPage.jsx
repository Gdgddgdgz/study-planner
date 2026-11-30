import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useSubject, useUpdateSubject, useDeleteSubject } from '../hooks/useSubjects';

const { Trash, Check, Book } = icons;

const colorOptions = ['#2563eb', '#15803d', '#0f766e', '#b45309', '#be185d', '#4338ca', '#b91c1c', '#0369a1'];

export default function EditSubjectPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: subjectData, isLoading } = useSubject(id);
  const updateSubjectMutation = useUpdateSubject();
  const deleteSubjectMutation = useDeleteSubject();

  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);

  const baseForm = {
    name: subjectData?.name || '',
    description: subjectData?.description || '',
    color: subjectData?.color || '#2563eb',
    icon: subjectData?.icon || '',
    targetHours: String(subjectData?.targetHours || 10),
    notes: subjectData?.notes || '',
  };

  const form = draft ? { ...baseForm, ...draft } : baseForm;
  const setForm = (updater) => {
    setDraft((prev) => {
      const current = prev ? { ...baseForm, ...prev } : baseForm;
      return typeof updater === 'function' ? updater(current) : updater;
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Subject name is required.');
      return;
    }

    updateSubjectMutation.mutate(
      { id, ...form },
      {
        onSuccess: () => {
          navigate('/subjects');
        },
        onError: (err) => {
          setError(err?.response?.data?.message || err?.message || 'Failed to save subject changes.');
        },
      }
    );
  };

  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    deleteSubjectMutation.mutate(id, {
      onSuccess: () => {
        navigate('/subjects');
      },
    });
  };

  if (isLoading) {
    return (
      <AppLayout title="Edit Subject">
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading subject details...
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Edit Subject">
      <div style={{ maxWidth: '640px' }}>
        {/* Preview Card */}
        <div
          className="card mb-24"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-sm)',
              background: `${form.color}16`,
              border: `1px solid ${form.color}33`,
              color: form.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Book />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '18px' }}>{form.name || 'Subject Name'}</div>
            <div className="text-sm text-secondary">
              {form.description || 'No description'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {error && (
            <div className="alert-banner error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="edit-subject-name">
              Subject Name *
            </label>
            <input
              id="edit-subject-name"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Computer Science"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-subject-desc">
              Description
            </label>
            <input
              id="edit-subject-desc"
              className="form-input"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Topics covered in this subject"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-subject-hours">
              Weekly Target Hours
            </label>
            <input
              id="edit-subject-hours"
              type="number"
              className="form-input"
              value={form.targetHours}
              onChange={(e) => setForm((p) => ({ ...p, targetHours: e.target.value }))}
              placeholder="e.g., 10"
              style={{ width: '130px' }}
            />
          </div>

          {/* Color Picker */}
          <div className="form-group">
            <span className="form-label">Subject Color</span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {colorOptions.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`swatch-btn ${form.color === c ? 'selected' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, color: c }))}
                  style={{ background: c, width: '30px', height: '30px' }}
                  aria-label={`Select color ${c}`}
                  aria-pressed={form.color === c}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-subject-notes">
              Notes / Study Tips
            </label>
            <textarea
              id="edit-subject-notes"
              className="form-input"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Any notes about this subject..."
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleteSubjectMutation.isPending}
            >
              <Trash /> {deleteSubjectMutation.isPending ? 'Deleting...' : 'Delete Subject'}
            </button>
            <div style={{ flex: 1 }} />
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/subjects')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={updateSubjectMutation.isPending}>
              <Check size={14} /> {updateSubjectMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
