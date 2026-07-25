import React, { useState, useContext, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, FileText, Folder, Star, TrendingUp,
  Bell, Archive, FlaskConical, Search, Sun, Moon, LogOut, Upload, X, Menu
} from 'lucide-react';
import api from '../api/axiosInstance';
import Toast from './Toast';

export default function MainLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState('dark');
  const [toasts, setToasts] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [remindersCount, setRemindersCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    api.get('/subjects').then(res => setSubjects(res.data)).catch(() => {});
    api.get('/reminders').then(res => {
      const activeCount = res.data.filter(rem => {
        const deadline = new Date(`${rem.exam_date.split('T')[0]}T${rem.exam_time || '23:59:00'}`);
        return deadline > new Date();
      }).length;
      setRemindersCount(activeCount);
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const avatarLetters = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'ST';

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/subjects', icon: <BookOpen size={18} />, label: 'Subjects & Semesters' },
    { to: '/notes', icon: <FileText size={18} />, label: 'Notes Library' }
  ];

  const examNavItems = [
    { to: '/bookmarks', icon: <Star size={18} />, label: 'Bookmarks & Favorites' },
    { to: '/tracker', icon: <TrendingUp size={18} />, label: 'Study Progress' },
    { to: '/reminders', icon: <Bell size={18} />, label: 'Exam Reminders' },
    { to: '/pyq', icon: <Archive size={18} />, label: 'PYQ Archives' },
  ];

  return (
    <div id="app-container">
      {/* Mobile Sidebar Overlay */}
      <div className={`sidebar-overlay ${isSidebarOpen ? 'sidebar-open' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo"><BookOpen size={20} /></div>
          <div className="brand-text">SmartNotes</div>
        </div>

        <ul className="sidebar-menu">
          <li className="sidebar-section-label">Main Workspace</li>
          {navItems.map(item => (
            <li key={item.to} className="nav-item">
              <NavLink to={item.to} className={({ isActive }) => isActive ? 'active-link' : ''} onClick={() => setIsSidebarOpen(false)}>
                {({ isActive }) => (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '8px', color: isActive ? '#fff' : 'var(--text-muted)', background: isActive ? 'linear-gradient(135deg,var(--primary),var(--secondary))' : 'transparent', boxShadow: isActive ? '0 4px 14px var(--primary-glow)' : 'none', fontWeight: isActive ? 600 : 500, fontSize: '0.95rem', transition: 'all 0.2s' }}>
                    {item.icon}{item.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}

          <li className="sidebar-section-label">Exam Preparation</li>
          {examNavItems.map(item => (
            <li key={item.to} className="nav-item">
              <NavLink to={item.to} onClick={() => setIsSidebarOpen(false)}>
                {({ isActive }) => (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '8px', color: isActive ? '#fff' : 'var(--text-muted)', background: isActive ? 'linear-gradient(135deg,var(--primary),var(--secondary))' : 'transparent', boxShadow: isActive ? '0 4px 14px var(--primary-glow)' : 'none', fontWeight: isActive ? 600 : 500, fontSize: '0.95rem', transition: 'all 0.2s' }}>
                    {item.icon}{item.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}

          <li className="sidebar-section-label">AI Study Suite</li>
          <li className="nav-item">
            <NavLink to="/ai-lab" onClick={() => setIsSidebarOpen(false)}>
              {({ isActive }) => (
                <span style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '8px', color: isActive ? '#fff' : 'var(--accent-cyan)', background: isActive ? 'linear-gradient(135deg,var(--primary),var(--secondary))' : 'transparent', fontWeight: isActive ? 600 : 500, fontSize: '0.95rem', transition: 'all 0.2s' }}>
                  <FlaskConical size={18} />AI Study Suite
                </span>
              )}
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-user">
          <div className="user-avatar">{avatarLetters}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">Sem {user?.semester} · {user?.department?.split(' ')[0]}</div>
          </div>
          <button onClick={handleLogout} title="Logout" style={{ color: 'var(--text-muted)', cursor: 'pointer' }}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Top Header */}
      <header className="top-header">
        <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
          <Menu size={22} />
        </button>
        <div className="header-search">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            placeholder='Search notes (e.g. "Normalization", "Deadlock")'
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="icon-btn" onClick={() => navigate('/reminders')} title="Reminders">
            <Bell size={18} />
            {remindersCount > 0 && <span className="badge-dot"></span>}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowUploadModal(true)}>
            <Upload size={16} /> Upload Note
          </button>
        </div>
      </header>

      {/* Page Content */}
      <main className="main-content">
        <Outlet context={{ addToast, subjects, setSubjects }} />
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadNoteModal
          subjects={subjects}
          onClose={() => setShowUploadModal(false)}
          addToast={addToast}
        />
      )}

      {/* Toast Notifications */}
      <div id="toast-container">
        {toasts.map(t => <Toast key={t.id} message={t.message} type={t.type} />)}
      </div>
    </div>
  );
}

function UploadNoteModal({ subjects, onClose, addToast }) {
  const [form, setForm] = useState({ subject_id: '', category_name: 'Unit 1', title: '', description: '', file_type: 'pdf', file_url: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject_id || !form.title) { addToast('Please fill all required fields.', 'error'); return; }
    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(form).forEach(k => data.append(k, form[k]));
      if (file) data.append('file', file);
      await api.post('/notes', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      addToast('Note uploaded successfully!', 'success');
      onClose();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed.', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h3 className="modal-title">Upload Study Material 📤</h3>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Note Title *</label>
            <input className="form-input" placeholder="e.g. Unit 2 Normalization Notes" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <select className="form-select" value={form.subject_id} onChange={e => setForm(f => ({ ...f, subject_id: e.target.value }))} required>
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_code} - {s.subject_name.split('(')[0].trim()}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category_name} onChange={e => setForm(f => ({ ...f, category_name: e.target.value }))}>
                {['Unit 1','Unit 2','Unit 3','Unit 4','Unit 5','Important Questions','PYQs','Lab'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Material Format</label>
              <select className="form-select" value={form.file_type} onChange={e => setForm(f => ({ ...f, file_type: e.target.value }))}>
                <option value="pdf">PDF Document</option>
                <option value="ppt">PPT Presentation</option>
                <option value="docx">DOCX File</option>
                <option value="image">Image Note</option>
                <option value="audio">Voice Note</option>
                <option value="youtube">YouTube Link</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Upload File</label>
              <input type="file" className="form-input" style={{ padding: '7px 12px' }} onChange={e => setFile(e.target.files[0])} />
            </div>
          </div>
          {form.file_type === 'youtube' && (
            <div className="form-group">
              <label className="form-label">YouTube URL</label>
              <input className="form-input" placeholder="https://youtube.com/watch?v=..." value={form.file_url} onChange={e => setForm(f => ({ ...f, file_url: e.target.value }))} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Description & Topics</label>
            <textarea className="form-textarea" rows={3} placeholder="Brief description of topics covered..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Uploading...' : 'Upload Note'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
