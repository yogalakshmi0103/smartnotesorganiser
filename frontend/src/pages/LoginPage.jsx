import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [semester, setSemester] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!semester) {
      setError('Please select your current semester.');
      return;
    }
    setError('');
    const result = await login(email, password, semester);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-hero">
        <div className="auth-hero-content">
          <h1>SmartNotes</h1>
          <p>Your intelligent engineering study workspace. Organize notes, track syllabus, and ace your exams with AI.</p>
        </div>
      </div>
      
      <div className="auth-form-side">
        <div className="glass-card" style={{ width: '420px', maxWidth: '100%', padding: '36px' }}>
          <div style={{ textAlignment: 'center', textAlign: 'center', marginBottom: '24px' }}>
            <div className="brand-logo" style={{ margin: '0 auto 12px auto' }}>
              <BookOpen size={24} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Student Login</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
              Access your Smart Notes & Exam Workspace
            </p>
          </div>

        {error && (
          <div style={{ padding: '10px 14px', background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-rose)', borderRadius: '8px', color: '#fda4af', fontSize: '0.85rem', marginBottom: '16px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address:</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                placeholder="alex.student@engg.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password:</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Current Semester:</label>
            <select
              className="form-input"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
              style={{ color: semester ? 'inherit' : 'var(--text-muted)' }}
            >
              <option value="" disabled>Select semester...</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', fontSize: '0.85rem' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)' }}>Forgot Password?</Link>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading}>
            {loading ? 'Authenticating...' : <>Login to Workspace <ArrowRight size={18} /></>}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Register Now</Link>
        </div>
      </div>
      </div>
    </div>
  );
}
