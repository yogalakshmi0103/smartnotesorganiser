import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import { SearchX, FileText } from 'lucide-react';
import api from '../api/axiosInstance';

export default function SearchPage() {
  const { addToast, subjects } = useOutletContext();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    api.get('/notes')
      .then(res => {
        const q = query.toLowerCase();
        const filtered = res.data.filter(n =>
          n.title?.toLowerCase().includes(q) ||
          n.description?.toLowerCase().includes(q) ||
          n.category_name?.toLowerCase().includes(q) ||
          subjects.find(s => s.id === n.subject_id)?.subject_name?.toLowerCase().includes(q)
        );
        setNotes(filtered);
      })
      .catch(() => addToast('Search failed.', 'error'))
      .finally(() => setLoading(false));
  }, [query]);

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Search Results for "{query}" 🔍</h1>
          <p>{notes.length} matching study materials found</p>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center' }}>
          <SearchX size={64} style={{ margin: '0 auto 16px auto', opacity: 0.2 }} />
          <h3>No notes match "{query}"</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Try searching for topics like "Normalization", "Deadlock", "SQL", or "Scheduling"</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map(note => {
            const subject = subjects.find(s => s.id === note.subject_id) || {};
            return (
              <div key={note.id} className="note-card glass-card">
                <span className={`tag tag-${note.file_type}`}>{note.file_type?.toUpperCase()}</span>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: subject.color_code || 'var(--primary)', textTransform: 'uppercase', marginTop: '8px' }}>
                  {subject.subject_code} · {note.category_name}
                </div>
                <div className="note-title">{note.title}</div>
                {note.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '6px' }}>{note.description.slice(0, 80)}...</p>}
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
