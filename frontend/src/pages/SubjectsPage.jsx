import React, { useEffect, useState, useContext } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Plus, BookOpen, X } from 'lucide-react';
import api from '../api/axiosInstance';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#ec4899', '#a855f7'];

export default function SubjectsPage() {
  const { addToast, setSubjects: setGlobalSubjects } = useOutletContext();
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [notes, setNotes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const currentSemester = user?.semester || 1;
  const [form, setForm] = useState({ subject_name: '', subject_code: '', semester: currentSemester, color_code: '#6366f1' });

  useEffect(() => {
    Promise.all([api.get('/subjects'), api.get('/notes')])
      .then(([s, n]) => { setSubjects(s.data); setNotes(n.data); })
      .catch(() => addToast('Failed to load subjects.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = subjects.filter(s => Number(s.semester) === Number(currentSemester));

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/subjects', { ...form, semester: currentSemester });
      setSubjects(prev => [...prev, res.data]);
      if (setGlobalSubjects) setGlobalSubjects(prev => [...prev, res.data]);
      addToast('Subject added successfully!', 'success');
      setShowModal(false);
      setForm({ subject_name: '', subject_code: '', semester: currentSemester, color_code: '#6366f1' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add subject.', 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Subjects & Semester Workspace 📚</h1>
          <p>Manage your Engineering courses for Semester {currentSemester}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Add Subject
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <BookOpen size={56} style={{ margin: '0 auto 16px auto', opacity: 0.3 }} />
          <h3>No subjects in Semester {currentSemester}</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Add your first subject to get started.</p>
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Subject
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {filtered.map(sub => {
            const subNotes = notes.filter(n => n.subject_id === sub.id);
            return (
              <div key={sub.id} className="glass-card" style={{ padding: '24px', borderTop: `4px solid ${sub.color_code}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span className="tag" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-main)' }}>{sub.subject_code}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subNotes.length} Materials</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>{sub.subject_name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>Semester {sub.semester} · {sub.total_units} Units</p>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ width: '100%', height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: '100%', background: sub.color_code }}></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h3 className="modal-title">Add New Subject</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input className="form-input" placeholder="e.g. Database Management Systems" value={form.subject_name} onChange={e => setForm(f => ({ ...f, subject_name: e.target.value }))} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Subject Code *</label>
                  <input className="form-input" placeholder="e.g. CS501" value={form.subject_code} onChange={e => setForm(f => ({ ...f, subject_code: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <input className="form-input" value={`Semester ${currentSemester}`} disabled />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Subject Color</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color_code: c }))} style={{ width: '32px', height: '32px', borderRadius: '50%', background: c, border: form.color_code === c ? '3px solid white' : '3px solid transparent', cursor: 'pointer' }} />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Subject</button>
              </div>
            </form>
          </div>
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
