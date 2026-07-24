import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Archive, Download, Eye, Plus, X, Upload } from 'lucide-react';
import api from '../api/axiosInstance';

export default function PYQPage() {
  const { addToast, subjects } = useOutletContext();
  const [pyqs, setPyqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  
  // Upload form state
  const [uploadForm, setUploadForm] = useState({ subject_id: '', year: new Date().getFullYear().toString(), exam_type: 'End Semester', title: '' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchPYQs();
  }, []);

  const fetchPYQs = () => {
    setLoading(true);
    api.get('/pyq')
      .then(res => setPyqs(res.data))
      .catch(() => addToast('Failed to load PYQs.', 'error'))
      .finally(() => setLoading(false));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.subject_id) return addToast('Please select a subject.', 'error');
    if (!uploadForm.title) return addToast('Please enter a title.', 'error');
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('subject_id', uploadForm.subject_id);
      formData.append('year', uploadForm.year);
      formData.append('exam_type', uploadForm.exam_type);
      formData.append('title', uploadForm.title);
      if (file) formData.append('file', file);

      await api.post('/pyq', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      addToast('PYQ uploaded successfully!', 'success');
      setShowModal(false);
      setFile(null);
      setUploadForm({ subject_id: '', year: new Date().getFullYear().toString(), exam_type: 'End Semester', title: '' });
      fetchPYQs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to upload PYQ.', 'error');
    }
    setUploading(false);
  };

  const filtered = pyqs.filter(p => {
    if (yearFilter !== 'all' && String(p.year) !== String(yearFilter)) return false;
    if (subjectFilter !== 'all' && String(p.subject_id) !== String(subjectFilter)) return false;
    return true;
  });

  const years = [...new Set(pyqs.map(p => p.year))].sort((a, b) => b - a);

  if (loading && pyqs.length === 0) return <Spinner />;

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Previous Year Question Papers (PYQ) 📑</h1>
          <p>Year-wise solved university exam papers — {filtered.length} papers available</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Upload PYQ
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <select className="form-select" style={{ width: '200px' }} value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
          <option value="all">All Subjects</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name.split('(')[0].trim()}</option>)}
        </select>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button onClick={() => setYearFilter('all')} className={`btn ${yearFilter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm`}>All Years</button>
          {years.map(y => (
            <button key={y} onClick={() => setYearFilter(y)} className={`btn ${yearFilter === String(y) ? 'btn-primary' : 'btn-secondary'} btn-sm`}>{y}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '80px', textAlign: 'center' }}>
          <Archive size={64} style={{ margin: '0 auto 16px auto', opacity: 0.2 }} />
          <h3>No PYQ papers found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>PYQ archives for these filters are not yet uploaded.</p>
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
                      <a href={fileUrl} download target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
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

      {/* Upload Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h3 className="modal-title">Upload PYQ Paper</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g. Mid Semester - Set A" value={uploadForm.title} onChange={e => setUploadForm({...uploadForm, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <select className="form-select" value={uploadForm.subject_id} onChange={e => setUploadForm({...uploadForm, subject_id: e.target.value})} required>
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Year</label>
                  <input type="number" className="form-input" value={uploadForm.year} onChange={e => setUploadForm({...uploadForm, year: e.target.value})} />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Exam Type</label>
                  <select className="form-select" value={uploadForm.exam_type} onChange={e => setUploadForm({...uploadForm, exam_type: e.target.value})}>
                    <option>Mid Semester</option>
                    <option>End Semester</option>
                    <option>Model Exam</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Question Paper File (PDF/Image)</label>
                <div style={{ border: '2px dashed var(--glass-border)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <input type="file" id="pyq_file" style={{ display: 'none' }} accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files[0])} />
                  <label htmlFor="pyq_file" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <Upload size={24} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ color: file ? 'var(--primary)' : 'var(--text-main)', fontWeight: 600 }}>{file ? file.name : 'Click to select file'}</span>
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload PYQ'}</button>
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
