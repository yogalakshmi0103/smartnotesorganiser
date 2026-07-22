import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Archive, Download, Eye } from 'lucide-react';
import api from '../api/axiosInstance';

export default function PYQPage() {
  const { addToast, subjects } = useOutletContext();
  const [pyqs, setPyqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState('all');

  useEffect(() => {
    api.get('/pyq')
      .then(res => setPyqs(res.data))
      .catch(() => addToast('Failed to load PYQs.', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = yearFilter === 'all' ? pyqs : pyqs.filter(p => p.year === yearFilter);
  const years = [...new Set(pyqs.map(p => p.year))].sort((a, b) => b - a);

  if (loading) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Previous Year Question Papers (PYQ) 📑</h1>
          <p>Year-wise solved university exam papers — {pyqs.length} papers available</p>
        </div>
      </div>

      {/* Year Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button onClick={() => setYearFilter('all')} className={`btn ${yearFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}>All Years</button>
        {years.map(y => (
          <button key={y} onClick={() => setYearFilter(y)} className={`btn ${yearFilter === y ? 'btn-primary' : 'btn-secondary'}`}>{y} Papers</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center' }}>
          <Archive size={64} style={{ margin: '0 auto 16px auto', opacity: 0.2 }} />
          <h3>No PYQ papers found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>PYQ archives for {yearFilter === 'all' ? 'any year' : yearFilter} are not yet uploaded.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtered.map(pyq => {
            const subject = subjects.find(s => s.id === pyq.subject_id) || {};
            const fileUrl = pyq.download_url?.startsWith('/uploads') ? `http://localhost:5000${pyq.download_url}` : pyq.download_url;
            return (
              <div key={pyq.id} className="glass-card" style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'rgba(6,182,212,0.15)', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0, border: '1px solid rgba(6,182,212,0.3)' }}>
                    {pyq.year}
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{pyq.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>
                      {subject.subject_name?.split('(')[0].trim() || 'Engineering'} · {pyq.exam_type}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  {fileUrl && fileUrl !== '#' ? (
                    <>
                      <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        <Eye size={14} /> View
                      </a>
                      <a href={fileUrl} download className="btn btn-primary btn-sm">
                        <Download size={14} /> Download
                      </a>
                    </>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dark)' }}>File not uploaded</span>
                  )}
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
