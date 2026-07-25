import React, { useEffect, useState, useContext } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { TrendingUp, CheckCircle, Circle } from 'lucide-react';
import api from '../api/axiosInstance';

export default function TrackerPage() {
  const { addToast, subjects } = useOutletContext();
  const { user } = useContext(AuthContext);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentSemester = user?.semester || 1;
  const filteredSubjects = subjects.filter(s => Number(s.semester) === Number(currentSemester));

  useEffect(() => {
    api.get('/progress')
      .then(res => setProgress(res.data))
      .catch(() => addToast('Failed to load progress.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (item) => {
    try {
      const res = await api.put(`/progress/${item.id}/toggle`);
      setProgress(prev => prev.map(p => p.id === item.id ? { ...p, is_completed: res.data.is_completed } : p));
      addToast(res.data.is_completed ? '✅ Unit marked complete!' : 'Unit marked incomplete.', 'success');
    } catch {
      addToast('Failed to update progress.', 'error');
    }
  };

  if (loading) return <Spinner />;

  // Only count progress for subjects in the current semester
  const filteredProgress = progress.filter(p => {
    const sub = subjects.find(s => s.id === p.subject_id);
    return sub && Number(sub.semester) === Number(currentSemester);
  });

  const totalCompleted = filteredProgress.filter(p => p.is_completed).length;
  const totalUnits = filteredProgress.length;
  const overallPct = totalUnits ? Math.round((totalCompleted / totalUnits) * 100) : 0;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Study Progress Tracker 📈</h1>
          <p>{totalCompleted} of {totalUnits} units completed · Overall {overallPct}% syllabus mastered</p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontWeight: 700 }}>Overall Syllabus Completion</span>
          <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.2rem' }}>{overallPct}%</span>
        </div>
        <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ width: `${overallPct}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 1s ease', borderRadius: '10px' }}></div>
        </div>
      </div>

      {/* Per-Subject Progress */}
      {filteredSubjects.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <TrendingUp size={56} style={{ margin: '0 auto 16px auto', opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)' }}>Add subjects and progress units for Semester {currentSemester} to track your study progress.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {filteredSubjects.map(sub => {
            const subProgress = filteredProgress.filter(p => p.subject_id === sub.id);
            const done = subProgress.filter(p => p.is_completed).length;
            const total = subProgress.length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <div key={sub.id} className="glass-card" style={{ padding: '24px', borderLeft: `5px solid ${sub.color_code}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{sub.subject_name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>Semester {sub.semester} · {done} of {total} units completed</p>
                  </div>
                  <span style={{ fontSize: '1.5rem', fontWeight: 800, color: sub.color_code }}>{pct}%</span>
                </div>
                <div style={{ width: '100%', height: '7px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: sub.color_code, transition: 'width 0.8s ease' }}></div>
                </div>
                {subProgress.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No units tracked for this subject yet.</p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                    {subProgress.map(item => (
                      <div key={item.id} onClick={() => handleToggle(item)} className="glass-card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', transition: 'all 0.2s' }}>
                        {item.is_completed
                          ? <CheckCircle size={18} style={{ color: sub.color_code, flexShrink: 0 }} />
                          : <Circle size={18} style={{ color: 'var(--text-dark)', flexShrink: 0 }} />
                        }
                        <span style={{ fontWeight: 600, fontSize: '0.88rem', textDecoration: item.is_completed ? 'line-through' : 'none', color: item.is_completed ? 'var(--text-muted)' : 'var(--text-main)' }}>
                          {item.unit_name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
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
