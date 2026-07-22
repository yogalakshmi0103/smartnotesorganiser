import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Star, FileText } from 'lucide-react';
import api from '../api/axiosInstance';

export default function BookmarksPage() {
  const { addToast, subjects } = useOutletContext();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notes')
      .then(res => setNotes(res.data.filter(n => n.is_bookmarked || n.is_favorite)))
      .catch(() => addToast('Failed to load bookmarks.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (note) => {
    try {
      await api.put(`/notes/${note.id}/bookmark`);
      setNotes(prev => prev.filter(n => n.id !== note.id));
      addToast('Bookmark removed.', 'success');
    } catch {
      addToast('Failed to update bookmark.', 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Bookmarks & Starred Notes ⭐</h1>
          <p>Your saved notes for quick exam revision access</p>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center' }}>
          <Star size={64} style={{ margin: '0 auto 16px auto', opacity: 0.2 }} />
          <h3>No bookmarked notes yet</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Star important notes in your library to access them quickly before exams!</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map(note => {
            const subject = subjects.find(s => s.id === note.subject_id) || {};
            return (
              <div key={note.id} className="note-card glass-card" style={{ borderLeft: `3px solid var(--accent-amber)` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className={`tag tag-${note.file_type}`}>{note.file_type?.toUpperCase()}</span>
                  <button onClick={() => handleRemove(note)} title="Remove bookmark" style={{ color: 'var(--accent-amber)', cursor: 'pointer' }}>
                    <Star size={16} fill="var(--accent-amber)" />
                  </button>
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: subject.color_code || 'var(--primary)', textTransform: 'uppercase', marginTop: '8px' }}>
                  {subject.subject_code} · {note.category_name}
                </div>
                <div className="note-title">{note.title}</div>
                <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--glass-border)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(note.created_at).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function Spinner() {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
    <div style={{ width: '40px', height: '40px', border: '4px solid var(--glass-border)', borderTop: '4px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
  </div>;
}
