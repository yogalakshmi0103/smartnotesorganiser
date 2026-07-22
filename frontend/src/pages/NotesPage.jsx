import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FileText, Star, Share2, Eye, X, ExternalLink } from 'lucide-react';
import api from '../api/axiosInstance';

const FILE_ICONS = { pdf: '📄', ppt: '📊', docx: '📝', image: '🖼️', audio: '🎙️', youtube: '▶️' };

export default function NotesPage() {
  const { addToast, subjects } = useOutletContext();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewNote, setViewNote] = useState(null);

  useEffect(() => {
    api.get('/notes')
      .then(res => setNotes(res.data))
      .catch(() => addToast('Failed to load notes.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = notes.filter(n => {
    if (subjectFilter !== 'all' && String(n.subject_id) !== String(subjectFilter)) return false;
    if (catFilter !== 'all' && n.category_name !== catFilter) return false;
    if (typeFilter !== 'all' && n.file_type !== typeFilter) return false;
    return true;
  });

  const handleToggleBookmark = async (note) => {
    try {
      await api.put(`/notes/${note.id}/bookmark`);
      setNotes(prev => prev.map(n => n.id === note.id ? { ...n, is_bookmarked: !n.is_bookmarked } : n));
      addToast(note.is_bookmarked ? 'Bookmark removed.' : 'Note bookmarked!', 'success');
    } catch {
      addToast('Failed to update bookmark.', 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Notes Library & Study Materials 📄</h1>
          <p>{notes.length} files · PDF, PPT, DOCX, Images, Voice Notes, YouTube</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <select className="form-select" style={{ width: '200px' }} value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
          <option value="all">All Subjects</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name.split('(')[0].trim()}</option>)}
        </select>
        <select className="form-select" style={{ width: '160px' }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {['Unit 1','Unit 2','Unit 3','Unit 4','Unit 5','Important Questions','PYQs','Lab'].map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="form-select" style={{ width: '150px' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="all">All Formats</option>
          {['pdf','ppt','docx','image','audio','youtube'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
        </select>
        <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{filtered.length} results</span>
      </div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <FileText size={56} style={{ margin: '0 auto 16px auto', opacity: 0.3 }} />
          <h3>No notes found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Try adjusting your filters or upload a new note.</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filtered.map(note => {
            const subject = subjects.find(s => s.id === note.subject_id) || {};
            return (
              <div key={note.id} className="note-card glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className={`tag tag-${note.file_type}`}>{FILE_ICONS[note.file_type]} {note.file_type?.toUpperCase()}</span>
                  <button onClick={() => handleToggleBookmark(note)} style={{ cursor: 'pointer', color: note.is_bookmarked ? 'var(--accent-amber)' : 'var(--text-dark)' }}>
                    <Star size={16} fill={note.is_bookmarked ? 'var(--accent-amber)' : 'none'} />
                  </button>
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: subject.color_code || 'var(--primary)', textTransform: 'uppercase', marginTop: '8px' }}>
                  {subject.subject_code} · {note.category_name}
                </div>
                <div className="note-title">{note.title}</div>
                <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{note.file_size}</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setViewNote(note)}>
                      <Eye size={14} /> Open
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Note Modal */}
      {viewNote && <NoteViewModal note={viewNote} subjects={subjects} onClose={() => setViewNote(null)} addToast={addToast} />}
    </>
  );
}

function NoteViewModal({ note, subjects, onClose, addToast }) {
  const subject = subjects.find(s => s.id === note.subject_id) || {};
  const fileUrl = note.file_url?.startsWith('/uploads') ? `http://localhost:5000${note.file_url}` : note.file_url;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: '700px', maxWidth: '95vw' }}>
        <div className="modal-header">
          <h3 className="modal-title">📖 Study Material Preview</h3>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div style={{ marginBottom: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className={`tag tag-${note.file_type}`}>{note.file_type?.toUpperCase()}</span>
          <span className="tag tag-unit">{subject.subject_name?.split('(')[0].trim()} · {note.category_name}</span>
        </div>

        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>{note.title}</h2>
        {note.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>{note.description}</p>}

        {/* File Preview */}
        {note.file_type === 'pdf' && fileUrl && (
          <iframe src={fileUrl} style={{ width: '100%', height: '380px', border: 'none', borderRadius: '8px' }} title="PDF Preview" />
        )}
        {note.file_type === 'youtube' && (
          <iframe
            src={fileUrl?.includes('watch?v=') ? fileUrl.replace('watch?v=', 'embed/') : fileUrl}
            style={{ width: '100%', height: '320px', border: 'none', borderRadius: '8px' }}
            allowFullScreen title="YouTube Video"
          />
        )}
        {note.file_type === 'audio' && (
          <div style={{ padding: '24px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎙️</div>
            <audio controls style={{ width: '100%' }}>
              <source src={fileUrl} type="audio/mp3" />
            </audio>
          </div>
        )}
        {['image'].includes(note.file_type) && (
          <img src={fileUrl} alt={note.title} style={{ width: '100%', borderRadius: '8px', maxHeight: '380px', objectFit: 'contain' }} />
        )}
        {['ppt', 'docx'].includes(note.file_type) && (
          <div style={{ padding: '40px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>{note.file_type === 'ppt' ? '📊' : '📝'}</div>
            <p style={{ fontWeight: 600, marginBottom: '16px' }}>{note.title}</p>
            <a href={fileUrl} download className="btn btn-primary"><ExternalLink size={16} /> Download File</a>
          </div>
        )}

        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uploaded: {new Date(note.created_at).toLocaleDateString()}</span>
          {fileUrl && <a href={fileUrl} download target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><ExternalLink size={14} /> Download</a>}
        </div>
      </div>
    </div>
  );
}

function Spinner() {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
    <div style={{ width: '40px', height: '40px', border: '4px solid var(--glass-border)', borderTop: '4px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
  </div>;
}
