import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bell, Plus, X, Calendar } from 'lucide-react';
import api from '../api/axiosInstance';

export default function RemindersPage() {
  const { addToast, subjects } = useOutletContext();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ subject_id: '', title: '', exam_date: '', exam_time: '10:00', units_to_revise: '', priority: 'medium' });

  const fetchActiveReminders = () => {
    api.get('/reminders')
      .then(res => {
        const activeReminders = res.data.filter(rem => {
          const deadline = new Date(`${rem.exam_date.split('T')[0]}T${rem.exam_time || '23:59:00'}`);
          return deadline > new Date();
        });
        setReminders(activeReminders);
      })
      .catch(() => addToast('Failed to load reminders.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchActiveReminders();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.subject_id || !form.title || !form.exam_date) { addToast('Please fill all required fields.', 'error'); return; }
    try {
      const res = await api.post('/reminders', form);
      setReminders(prev => [res.data, ...prev]);
      addToast('Exam reminder scheduled!', 'success');
      setShowModal(false);
      setForm({ subject_id: '', title: '', exam_date: '', exam_time: '10:00', units_to_revise: '', priority: 'medium' });
      // Refresh to get full data with subject_name
      fetchActiveReminders();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add reminder.', 'error');
    }
  };

  const PRIORITY_STYLES = {
    high: { bg: 'rgba(244,63,94,0.15)', color: '#fda4af', border: 'rgba(244,63,94,0.4)' },
    medium: { bg: 'rgba(245,158,11,0.15)', color: '#fde047', border: 'rgba(245,158,11,0.3)' },
    low: { bg: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: 'rgba(16,185,129,0.3)' },
  };

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Exam Reminders & Notifications ⏰</h1>
          <p>Schedule internal tests, practicals, and university exams</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Reminder
        </button>
      </div>

      {reminders.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center' }}>
          <Bell size={64} style={{ margin: '0 auto 16px auto', opacity: 0.2 }} />
          <h3>No exam reminders scheduled</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Add your internal exam dates to get study alerts!</p>
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowModal(true)}>
            <Plus size={16} /> Schedule First Reminder
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {reminders.map(rem => {
            const p = PRIORITY_STYLES[rem.priority] || PRIORITY_STYLES.medium;
            return (
              <div key={rem.id} className="glass-card" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: p.bg, border: `1px solid ${p.border}`, color: p.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                    <Calendar size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{rem.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
                      {rem.subject_name} · {new Date(rem.exam_date).toLocaleDateString()} at {rem.exam_time}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                  <span style={{ padding: '5px 12px', borderRadius: '999px', background: p.bg, color: p.color, border: `1px solid ${p.border}`, fontSize: '0.78rem', fontWeight: 600 }}>
                    📖 {rem.units_to_revise}
                  </span>
                  <span style={{ padding: '3px 10px', borderRadius: '999px', background: p.bg, color: p.color, fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    {rem.priority}
                  </span>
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
              <h3 className="modal-title">Schedule Exam Reminder ⏰</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Exam / Assessment Title *</label>
                <input className="form-input" placeholder="e.g. DBMS Internal Assessment II" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <select className="form-select" value={form.subject_id} onChange={e => setForm(f => ({ ...f, subject_id: e.target.value }))} required>
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name.split('(')[0].trim()}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input type="date" className="form-input" value={form.exam_date} onChange={e => setForm(f => ({ ...f, exam_date: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input type="time" className="form-input" value={form.exam_time} onChange={e => setForm(f => ({ ...f, exam_time: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Units to Revise</label>
                <input className="form-input" placeholder="e.g. Unit 2 & Unit 3" value={form.units_to_revise} onChange={e => setForm(f => ({ ...f, units_to_revise: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  <option value="high">🔴 High (Urgent)</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule Reminder</button>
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
