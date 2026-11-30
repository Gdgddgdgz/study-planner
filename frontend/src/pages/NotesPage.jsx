import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import icons from '../components/icons';
import { useSubjects } from '../hooks/useSubjects';
import { useSubjectFolders, useCreateFolder, useDeleteFolder } from '../hooks/useFolders';
import { useNotes, useUploadNote, useDeleteNote } from '../hooks/useNotes';

const {
  Folder,
  FolderPlus,
  FileText,
  Upload,
  Download,
  Trash,
  ExternalLink,
  Plus,
  X,
  Search,
  Book,
  Paperclip,
} = icons;

export default function NotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSubjectId = searchParams.get('subjectId');
  const initialFolderId = searchParams.get('folderId');

  const { data: subjects = [] } = useSubjects();
  const [pickedSubjectId, setSelectedSubjectId] = useState(
    initialSubjectId ? parseInt(initialSubjectId, 10) : null
  );

  const selectedSubjectId = pickedSubjectId ?? subjects[0]?.id ?? null;
  const currentSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  const { data: folders = [], isLoading: loadingFolders } = useSubjectFolders(selectedSubjectId);
  const [selectedFolderId, setSelectedFolderId] = useState(
    initialFolderId ? parseInt(initialFolderId, 10) : null
  );

  const handleSelectSubject = (id) => {
    setSelectedSubjectId(id);
    setSelectedFolderId(null);
    setSearchParams({ subjectId: id });
  };

  const handleSelectFolder = (folderId) => {
    setSelectedFolderId(folderId);
    if (folderId) {
      setSearchParams({ subjectId: selectedSubjectId, folderId });
    } else {
      setSearchParams({ subjectId: selectedSubjectId });
    }
  };

  const { data: notes = [], isLoading: loadingNotes } = useNotes(selectedSubjectId, selectedFolderId);
  const createFolderMutation = useCreateFolder();
  const deleteFolderMutation = useDeleteFolder();
  const uploadNoteMutation = useUploadNote();
  const deleteNoteMutation = useDeleteNote();

  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [newFolder, setNewFolder] = useState({
    name: '',
    description: '',
    color: '#2563eb',
  });

  const [uploadForm, setUploadForm] = useState({
    title: '',
    folderId: '',
    file: null,
    content: '',
  });

  const folderColors = ['#2563eb', '#15803d', '#b45309', '#be185d', '#4338ca', '#0369a1', '#b91c1c'];

  useEffect(() => {
    if (!showFolderModal && !showUploadModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowFolderModal(false);
        setShowUploadModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFolderModal, showUploadModal]);

  const handleCreateFolder = (e) => {
    e.preventDefault();
    if (!newFolder.name.trim() || !selectedSubjectId) return;

    createFolderMutation.mutate(
      {
        subjectId: selectedSubjectId,
        ...newFolder,
      },
      {
        onSuccess: (created) => {
          setShowFolderModal(false);
          setNewFolder({ name: '', description: '', color: '#2563eb' });
          if (created?.id) setSelectedFolderId(created.id);
        },
      }
    );
  };

  const handleDeleteFolder = (folderId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this folder and its notes?')) return;
    deleteFolderMutation.mutate(
      { id: folderId, subjectId: selectedSubjectId },
      {
        onSuccess: () => {
          if (selectedFolderId === folderId) setSelectedFolderId(null);
        },
      }
    );
  };

  const openUploadModal = () => {
    setUploadError('');
    setUploadForm((prev) => ({
      ...prev,
      folderId: selectedFolderId ? String(selectedFolderId) : '',
    }));
    setShowUploadModal(true);
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (isUploading || uploadNoteMutation.isPending) return;
    setUploadError('');

    if (!uploadForm.file && !uploadForm.title.trim() && !uploadForm.content.trim()) {
      setUploadError('Please choose a file or enter a note title.');
      return;
    }

    if (!selectedSubjectId) {
      setUploadError('Please select or create a subject before uploading.');
      return;
    }

    setIsUploading(true);
    uploadNoteMutation.mutate(
      {
        file: uploadForm.file,
        title: uploadForm.title.trim(),
        subjectId: selectedSubjectId,
        folderId: uploadForm.folderId || selectedFolderId || null,
        content: uploadForm.content,
      },
      {
        onSuccess: () => {
          setIsUploading(false);
          setShowUploadModal(false);
          setUploadForm({ title: '', folderId: '', file: null, content: '' });
        },
        onError: (err) => {
          setIsUploading(false);
          setUploadError(err?.response?.data?.message || err?.message || 'Failed to upload note');
        },
      }
    );
  };

  const handleDeleteNote = (noteId) => {
    if (!window.confirm('Delete this note and its file?')) return;
    deleteNoteMutation.mutate({ noteId, subjectId: selectedSubjectId });
  };

  const filteredNotes = notes.filter((n) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title?.toLowerCase().includes(q) ||
      n.fileName?.toLowerCase().includes(q) ||
      n.content?.toLowerCase().includes(q)
    );
  });

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileTypeBadge = (fileType, fileName) => {
    const ext = fileName?.split('.').pop()?.toUpperCase() || 'FILE';
    let bg = '#475569';
    if (fileType?.includes('pdf') || ext === 'PDF') bg = '#b91c1c';
    else if (fileType?.includes('image') || ['PNG', 'JPG', 'JPEG', 'WEBP'].includes(ext)) bg = '#15803d';
    else if (ext === 'DOC' || ext === 'DOCX') bg = '#1d4ed8';
    else if (ext === 'PPT' || ext === 'PPTX') bg = '#c2410c';
    else if (ext === 'TXT' || ext === 'MD') bg = '#4338ca';

    return (
      <span
        style={{
          background: bg,
          color: '#ffffff',
          fontSize: '10px',
          fontWeight: 700,
          padding: '2px 6px',
          borderRadius: '4px',
          letterSpacing: '0.04em',
        }}
      >
        {ext}
      </span>
    );
  };

  return (
    <>
      <AppLayout title="Notes & Topic Folders" onAddClick={openUploadModal}>
        {/* Header Controls */}
        <div
          className="card mb-24"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '16px 20px',
          }}
        >
          {/* Subject Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className="text-sm font-semibold text-secondary">Subject:</span>
            <div className="filter-row">
              {subjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub.id)}
                  className={`filter-chip ${selectedSubjectId === sub.id ? 'active' : ''}`}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: sub.color || 'var(--accent-primary)',
                    }}
                  />
                  <span>{sub.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowFolderModal(true)}
              disabled={!selectedSubjectId}
            >
              <FolderPlus size={15} />
              <span>New Topic Folder</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={openUploadModal}
              disabled={!selectedSubjectId}
            >
              <Upload size={15} />
              <span>Upload</span>
            </button>
          </div>
        </div>

        {/* Topic Folders Section */}
        <div style={{ marginBottom: '28px' }}>
          <div className="section-header" style={{ marginBottom: '14px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Folder size={18} color="var(--accent-primary)" />
              <span>Topic Folders in {currentSubject?.name || 'Subject'}</span>
              <span className="badge badge-gray">
                {folders.length} {folders.length === 1 ? 'folder' : 'folders'}
              </span>
            </h2>
          </div>

          {loadingFolders ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading folders...
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
                gap: '14px',
              }}
            >
              {/* All Topics button */}
              <button
                type="button"
                onClick={() => handleSelectFolder(null)}
                className="card"
                style={{
                  padding: '14px 16px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  borderColor: selectedFolderId === null ? 'var(--accent-primary)' : 'var(--border-color)',
                  background: selectedFolderId === null ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Book size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>All Topics</div>
                  <div className="text-xs text-muted">All subject notes</div>
                </div>
              </button>

              {/* Subject Topic Folders */}
              {folders.map((folder) => {
                const isSelected = selectedFolderId === folder.id;
                const folderColor = folder.color || '#2563eb';
                return (
                  <div
                    key={folder.id}
                    className="card"
                    style={{
                      padding: '10px 12px',
                      borderColor: isSelected ? folderColor : 'var(--border-color)',
                      background: isSelected ? `${folderColor}10` : 'var(--bg-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectFolder(folder.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        overflow: 'hidden',
                        flex: 1,
                        background: 'none',
                        border: 'none',
                        padding: '4px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        color: 'inherit',
                      }}
                    >
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          minWidth: '38px',
                          borderRadius: 'var(--radius-sm)',
                          background: `${folderColor}18`,
                          color: folderColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Folder size={18} color={folderColor} />
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: '14px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {folder.name}
                        </div>
                        <div className="text-xs text-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {folder.notesCount || 0} {folder.notesCount === 1 ? 'note' : 'notes'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="icon-btn icon-btn-subtle icon-btn-danger"
                      onClick={(e) => handleDeleteFolder(folder.id, e)}
                      aria-label={`Delete folder "${folder.name}"`}
                      title="Delete folder and its notes"
                    >
                      <Trash size={13} />
                    </button>
                  </div>
                );
              })}

              {/* Add Folder Button */}
              <button
                type="button"
                onClick={() => setShowFolderModal(true)}
                className="subject-add-card"
                style={{ minHeight: '68px', flexDirection: 'row' }}
              >
                <Plus size={16} />
                <span>Create Topic Folder</span>
              </button>
            </div>
          )}
        </div>

        {/* Notes List Section */}
        <div>
          <div className="section-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 className="section-title">
                {selectedFolderId
                  ? `Notes in "${folders.find((f) => f.id === selectedFolderId)?.name || 'Folder'}"`
                  : `All Notes for ${currentSubject?.name || 'Subject'}`}
              </h2>
              <p className="text-xs text-muted" style={{ marginTop: '2px' }}>
                Files uploaded and organized for this subject.
              </p>
            </div>

            <div className="search-bar" style={{ width: '230px' }}>
              <Search />
              <input
                type="search"
                aria-label="Filter notes"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {loadingNotes ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading notes...
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-icon">
                <FileText size={24} />
              </div>
              <div className="empty-title">No notes in this topic yet</div>
              <div className="empty-text">
                Upload lecture slides, topic PDFs, textbook notes, or images for this subject.
              </div>
              <button type="button" className="btn btn-primary" onClick={openUploadModal}>
                <Upload size={16} />
                <span>Upload First Note</span>
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '16px',
              }}
            >
              {filteredNotes.map((note) => {
                const viewUrl = note.downloadUrl || note.fileUrl;
                const folderObj = folders.find((f) => f.id === note.folderId);

                return (
                  <div
                    key={note.id}
                    className="card"
                    style={{
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '10px',
                          gap: '8px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {getFileTypeBadge(note.fileType, note.fileName)}
                          {folderObj && (
                            <span className="badge badge-gray">{folderObj.name}</span>
                          )}
                        </div>
                        <span className="badge badge-green">Uploaded</span>
                      </div>

                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '15px',
                          color: 'var(--text-primary)',
                          marginBottom: '4px',
                          lineHeight: 1.35,
                        }}
                      >
                        {note.title}
                      </div>

                      {note.fileName && (
                        <div
                          className="text-xs text-secondary"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginBottom: '8px',
                          }}
                        >
                          <Paperclip size={12} />
                          <span
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '180px',
                            }}
                          >
                            {note.fileName}
                          </span>
                          {note.fileSize && (
                            <span className="text-muted">({formatFileSize(note.fileSize)})</span>
                          )}
                        </div>
                      )}

                      {note.content && (
                        <div
                          className="text-xs text-secondary"
                          style={{
                            background: 'var(--bg-primary)',
                            padding: '8px 10px',
                            borderRadius: 'var(--radius-sm)',
                            marginTop: '6px',
                            maxHeight: '60px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {note.content}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '10px',
                        borderTop: '1px solid var(--border-light)',
                      }}
                    >
                      <div className="text-xs text-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {new Date(note.createdAt).toLocaleDateString()}
                      </div>

                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {viewUrl && (
                          <a
                            href={viewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-secondary"
                            style={{ padding: '5px 9px', fontSize: '12px' }}
                          >
                            <ExternalLink size={12} />
                            <span>View</span>
                          </a>
                        )}

                        {viewUrl && (
                          <a
                            href={viewUrl}
                            download={note.fileName || 'note'}
                            className="btn btn-secondary"
                            style={{ padding: '5px 9px', fontSize: '12px' }}
                          >
                            <Download size={12} />
                            <span>Download</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                          className="icon-btn icon-btn-subtle icon-btn-danger"
                          aria-label={`Delete note "${note.title}"`}
                          title="Delete note"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AppLayout>

      {/* Modal: Create Topic Folder */}
      {showFolderModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFolderModal(false);
          }}
        >
          <div className="card modal-card" role="dialog" aria-modal="true" aria-labelledby="folder-modal-title">
            <div className="section-header" style={{ marginBottom: '20px' }}>
              <h3 id="folder-modal-title" style={{ fontSize: '17px', fontWeight: 700 }}>
                New Topic Folder
              </h3>
              <button
                type="button"
                className="icon-btn icon-btn-subtle"
                onClick={() => setShowFolderModal(false)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateFolder} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="folder-name-input">
                  Folder / Topic Name
                </label>
                <input
                  id="folder-name-input"
                  className="form-input"
                  placeholder="e.g. Unit 1: Computer Architecture"
                  value={newFolder.name}
                  onChange={(e) => setNewFolder((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="folder-desc-input">
                  Description (Optional)
                </label>
                <input
                  id="folder-desc-input"
                  className="form-input"
                  placeholder="Key concepts, syllabus topics..."
                  value={newFolder.description}
                  onChange={(e) => setNewFolder((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <span className="form-label">Folder Color</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {folderColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`swatch-btn ${newFolder.color === c ? 'selected' : ''}`}
                      onClick={() => setNewFolder((prev) => ({ ...prev, color: c }))}
                      style={{ background: c }}
                      aria-label={`Select folder color ${c}`}
                      aria-pressed={newFolder.color === c}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowFolderModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={createFolderMutation.isPending}
                >
                  {createFolderMutation.isPending ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Upload Note */}
      {showUploadModal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUploadModal(false);
          }}
        >
          <div className="card modal-card" role="dialog" aria-modal="true" aria-labelledby="upload-modal-title">
            <div className="section-header" style={{ marginBottom: '20px' }}>
              <div>
                <h3 id="upload-modal-title" style={{ fontSize: '17px', fontWeight: 700 }}>
                  Upload Note
                </h3>
                <div className="text-xs text-muted">Stored in {currentSubject?.name}</div>
              </div>
              <button
                type="button"
                className="icon-btn icon-btn-subtle"
                onClick={() => setShowUploadModal(false)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            {uploadError && (
              <div className="alert-banner error mb-16" role="alert">
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <span className="form-label">Select File (PDF, Image, Doc, etc.)</span>
                <label
                  style={{
                    border: '1.5px dashed var(--accent-primary)',
                    borderRadius: 'var(--radius-md)',
                    padding: '22px 16px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    display: 'block',
                    background: 'var(--accent-soft)',
                  }}
                >
                  <input
                    type="file"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadForm((prev) => ({
                          ...prev,
                          file,
                          title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
                        }));
                      }
                    }}
                  />
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'var(--bg-surface)',
                      color: 'var(--accent-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 8px',
                    }}
                  >
                    <Upload size={18} />
                  </div>
                  {uploadForm.file ? (
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {uploadForm.file.name}
                      </div>
                      <div className="text-xs text-muted" style={{ marginTop: '2px' }}>
                        {formatFileSize(uploadForm.file.size)} • Click to replace
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>Click to choose file</div>
                      <div className="text-xs text-muted" style={{ marginTop: '2px' }}>
                        PDF, PNG, JPG, DOCX, TXT up to 25MB
                      </div>
                    </div>
                  )}
                </label>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="upload-folder-select">
                  Topic Folder
                </label>
                <select
                  id="upload-folder-select"
                  className="form-input form-select"
                  value={uploadForm.folderId}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, folderId: e.target.value }))}
                >
                  <option value="">General (No Topic Folder)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="upload-note-title">
                  Note Title
                </label>
                <input
                  id="upload-note-title"
                  className="form-input"
                  placeholder="e.g. Chapter 1 Summary"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="upload-note-content">
                  Additional Content / Text Notes (Optional)
                </label>
                <textarea
                  id="upload-note-content"
                  className="form-input"
                  rows={3}
                  placeholder="Key formulas, lecture notes, or summaries..."
                  value={uploadForm.content}
                  onChange={(e) => setUploadForm((prev) => ({ ...prev, content: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowUploadModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={isUploading || uploadNoteMutation.isPending}
                >
                  {isUploading || uploadNoteMutation.isPending ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
