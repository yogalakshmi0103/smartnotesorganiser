import React, { useEffect, useState, useContext } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FileText, BookOpen, Star, TrendingUp, Clock, Upload, ChevronRight, Bookmark } from 'lucide-react';
import api from '../api/axiosInstance';

const FILE_TYPE_COLORS = {
  pdf: '#f43f5e', ppt: '#f59e0b', docx: '#3b82f6',
  image: '#10b981', audio: '#8b5cf6', youtube: '#ef4444'
};

export default function DashboardPage() {
  const { user } = useContext(AuthContext);
  const { addToast } = useOutletContext();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/notes'),
      api.get('/subjects'),
      api.get('/reminders'),
      api.get('/progress'),
    ]).then(([n, s, r, p]) => {
      setNotes(n.data);
      setSubjects(s.data);
      setReminders(r.data);
      setProgress(p.data);
    }).catch(() => addToast('Could not load dashboard data.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const currentSemester = user?.semester || 1;
  
  const filteredSubjects = subjects.filter(s => Number(s.semester) === Number(currentSemester));
  const filteredNotes = notes.filter(n => {
    const sub = subjects.find(s => s.id === n.subject_id);
    return sub && Number(sub.semester) === Number(currentSemester);
  });
  const filteredReminders = reminders.filter(r => {
    const sub = subjects.find(s => s.id === r.subject_id);
    return sub && Number(sub.semester) === Number(currentSemester);
  });
  const filteredProgress = progress.filter(p => {
    const sub = subjects.find(s => s.id === p.subject_id);
    return sub && Number(sub.semester) === Number(currentSemester);
  });

  const totalNotes = filteredNotes.length;
  const bookmarked = filteredNotes.filter(n => n.is_bookmarked || n.is_favorite).length;
  const completedUnits = filteredProgress.filter(p => p.is_completed).length;
  const totalUnits = filteredProgress.length || 1;
  const progressPct = filteredProgress.length === 0 ? 0 : Math.round((completedUnits / totalUnits) * 100);

  const avatarLetters = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'ST';

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '16px', color: 'var(--text-muted)' }}><div style={{ width: '48px', height: '48px', border: '4px solid var(--glass-border)', borderTop: '4px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div><p>Loading your workspace...</p></div>;

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p>Engineering Study Workspace · Semester {user?.semester} · {user?.department}</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="kpi-grid">
        {[
          { label: 'Total Notes', value: totalNotes, icon: <FileText size={22} />, cls: '' },
          { label: 'Active Subjects', value: filteredSubjects.length, icon: <BookOpen size={22} />, cls: 'purple' },
          { label: 'Saved & Bookmarked', value: bookmarked, icon: <Star size={22} />, cls: 'cyan' },
          { label: 'Syllabus Progress', value: `${progressPct}%`, icon: <TrendingUp size={22} />, cls: 'emerald' },
        ].map(kpi => (
          <div key={kpi.label} className={`kpi-card glass-card ${kpi.cls}`}>
            <div className="kpi-icon">{kpi.icon}</div>
            <div className="kpi-details">
              <div className="kpi-value">{kpi.value}</div>
              <div className="kpi-label">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        <div>
          {/* Recent Notes */}
          <div className="dash-section glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} /> Recent Study Materials
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/notes')}>View All <ChevronRight size={14} /></button>
            </div>
            {filteredNotes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                <FileText size={48} style={{ margin: '0 auto 12px auto', opacity: 0.3 }} />
                <p>No notes uploaded yet.</p>
                <button className="btn btn-primary btn-sm" style={{ marginTop: '12px' }} onClick={() => navigate('/notes')}>
                  <Upload size={16} /> Upload First Note
                </button>
              </div>
            ) : (
              <div className="notes-grid">
                {filteredNotes.slice(0, 3).map(note => (
                  <NoteCard key={note.id} note={note} subjects={filteredSubjects} onNavigate={() => navigate('/notes')} />
                ))}
              </div>
            )}
          </div>

          {/* Study Progress Overview */}
          {filteredSubjects.length > 0 && (
            <div className="dash-section glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} style={{ color: 'var(--accent-emerald)' }} /> Syllabus Progress Overview
                </h3>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/tracker')}>Full Tracker <ChevronRight size={14} /></button>
              </div>
              {filteredSubjects.slice(0, 3).map(sub => {
                const subProgress = filteredProgress.filter(p => p.subject_id === sub.id);
                const done = subProgress.filter(p => p.is_completed).length;
                const total = subProgress.length || 1;
                const pct = Math.round((done / total) * 100);
                return (
                  <div key={sub.id} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600 }}>{sub.subject_name}</span>
                      <span style={{ color: sub.color_code, fontWeight: 700 }}>{pct}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: sub.color_code, transition: 'width 0.8s ease' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div>
          {/* Upcoming Exams */}
          <div className="dash-section glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} style={{ color: 'var(--accent-amber)' }} /> Upcoming Exams
              </h3>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/reminders')}>View All</button>
            </div>
            {filteredReminders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No upcoming reminders. <button onClick={() => navigate('/reminders')} style={{ color: 'var(--primary)', cursor: 'pointer' }}>Add one →</button></p>
            ) : filteredReminders.slice(0, 3).map(rem => (
              <div key={rem.id} style={{ padding: '12px 14px', background: 'var(--bg-glass)', borderRadius: '8px', marginBottom: '10px', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '4px' }}>{rem.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rem.subject_name} · {new Date(rem.exam_date).toLocaleDateString()}</div>
                <div style={{ marginTop: '6px', fontSize: '0.75rem', padding: '3px 8px', background: rem.priority === 'high' ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.15)', color: rem.priority === 'high' ? '#fda4af' : '#fde047', borderRadius: '999px', display: 'inline-block' }}>
                  Revise: {rem.units_to_revise}
                </div>
              </div>
            ))}
          </div>

          {/* AI Quick Access */}
          <div className="dash-section glass-card" style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.15))', borderColor: 'var(--primary-glow)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🤖 AI Study Suite
            </h3>
            {[
              { label: 'AI Note Summarizer', emoji: '✨', path: '/ai-lab' },
              { label: 'Practice Quiz Generator', emoji: '🎯', path: '/ai-lab' },
              { label: '3D Flashcard Revision', emoji: '🃏', path: '/ai-lab' },
              { label: 'Voice Note Recorder', emoji: '🎙️', path: '/ai-lab' },
            ].map(tool => (
              <button key={tool.label} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'flex-start', marginBottom: '8px' }} onClick={() => navigate(tool.path)}>
                {tool.emoji} {tool.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function NoteCard({ note, subjects }) {
  const subject = subjects.find(s => s.id === note.subject_id) || {};
  return (
    <div className="note-card glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className={`tag tag-${note.file_type}`}>{note.file_type?.toUpperCase()}</span>
        {(note.is_bookmarked || note.is_favorite) && <Star size={16} style={{ color: 'var(--accent-amber)', fill: 'var(--accent-amber)' }} />}
      </div>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: subject.color_code || 'var(--primary)', textTransform: 'uppercase', marginTop: '8px' }}>
        {subject.subject_code} · {note.category_name}
      </div>
      <div className="note-title">{note.title}</div>
      <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{note.file_size}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(note.created_at).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
