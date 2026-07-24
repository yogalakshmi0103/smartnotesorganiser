import React, { useState, useRef, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bot, Send, X, Mic, MicOff, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../api/axiosInstance';

export default function AILabPage() {
  const { addToast, subjects } = useOutletContext();
  const [activeTab, setActiveTab] = useState('flashcards');

  const tabs = [
    { id: 'flashcards', label: '🃏 Flashcards' },
    { id: 'quiz', label: '🎯 Practice Quiz' },
    { id: 'summary', label: '✨ AI Summary' },
    { id: 'voice', label: '🎙️ Voice Notes' },
    { id: 'chat', label: '🤖 AI Chat' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1>AI Study Suite 🤖</h1>
          <p>Flashcards · Practice Quiz · AI Summarizer · Voice Notes · AI Study Assistant</p>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', flexWrap: 'wrap' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'flashcards' && <FlashcardsTab subjects={subjects} addToast={addToast} />}
      {activeTab === 'quiz' && <QuizTab subjects={subjects} addToast={addToast} />}
      {activeTab === 'summary' && <SummaryTab addToast={addToast} />}
      {activeTab === 'voice' && <VoiceTab addToast={addToast} />}
      {activeTab === 'chat' && <ChatTab />}
    </>
  );
}

/* ---- Flashcards ---- */
function FlashcardsTab({ subjects, addToast }) {
  const [flashcards, setFlashcards] = useState([]);
  const [subjectContext, setSubjectContext] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const generate = async () => {
    if (!subjectContext) return addToast('Select a subject first', 'error');
    setLoading(true);
    setFlashcards([]);
    setIdx(0);
    setFlipped(false);
    try {
      const res = await api.post('/ai/flashcards', { subjectContext });
      setFlashcards(res.data);
    } catch {
      addToast('Failed to generate flashcards', 'error');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select className="form-select" style={{ flex: 1 }} value={subjectContext} onChange={e => setSubjectContext(e.target.value)}>
          <option value="">Select a subject to generate flashcards...</option>
          {subjects.map(s => <option key={s.id} value={s.subject_name}>{s.subject_name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={generate} disabled={loading || !subjectContext}>
          {loading ? 'Generating...' : 'Generate 🃏'}
        </button>
      </div>

      {loading && <Spinner />}

      {!loading && flashcards.length > 0 && (
        <>
          <div className="glass-card" style={{ padding: '32px', textAlign: 'center', marginBottom: '24px', minHeight: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', borderColor: flipped ? 'var(--secondary)' : 'var(--glass-border)' }} onClick={() => setFlipped(!flipped)}>
            <span className="tag tag-unit" style={{ position: 'absolute', top: '20px', left: '20px' }}>{flashcards[idx].unit} · {flipped ? 'Answer' : 'Question'}</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.5, color: '#ffffff' }}>
              {flipped ? flashcards[idx].a : flashcards[idx].q}
            </div>
            <div style={{ position: 'absolute', bottom: '20px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {flipped ? '🔄 Click to see question' : '🔄 Click to reveal answer'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <button className="btn btn-secondary" onClick={() => { setIdx(i => (i - 1 + flashcards.length) % flashcards.length); setFlipped(false); }} disabled={flashcards.length <= 1}>← Previous</button>
            <span style={{ fontWeight: 700 }}>Card {idx + 1} of {flashcards.length}</span>
            <button className="btn btn-secondary" onClick={() => { setIdx(i => (i + 1) % flashcards.length); setFlipped(false); }} disabled={flashcards.length <= 1}>Next →</button>
          </div>
        </>
      )}

      {!loading && flashcards.length === 0 && subjectContext && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Click generate to create flashcards.</div>
      )}
    </div>
  );
}

/* ---- Quiz ---- */
function QuizTab({ subjects, addToast }) {
  const [quiz, setQuiz] = useState([]);
  const [subjectContext, setSubjectContext] = useState('');
  const [loading, setLoading] = useState(false);

  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const generate = async () => {
    if (!subjectContext) return addToast('Select a subject first', 'error');
    setLoading(true);
    setQuiz([]);
    setQIdx(0);
    setAnswers({});
    setSubmitted(false);
    try {
      const res = await api.post('/ai/quiz', { subjectContext });
      setQuiz(res.data);
    } catch {
      addToast('Failed to generate quiz', 'error');
    }
    setLoading(false);
  };

  const score = submitted ? quiz.filter(q => answers[q.id] === q.correct).length : 0;
  const q = quiz[qIdx];

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select className="form-select" style={{ flex: 1 }} value={subjectContext} onChange={e => setSubjectContext(e.target.value)}>
          <option value="">Select a subject to generate practice quiz...</option>
          {subjects.map(s => <option key={s.id} value={s.subject_name}>{s.subject_name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={generate} disabled={loading || !subjectContext}>
          {loading ? 'Generating...' : 'Generate 🎯'}
        </button>
      </div>

      {loading && <Spinner />}

      {!loading && quiz.length > 0 && !submitted && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span className="tag tag-unit">Question {qIdx + 1} of {quiz.length}</span>
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{Object.keys(answers).length}/{quiz.length} answered</span>
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '20px' }}>{q.question}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            {q.opts.map((opt, i) => (
              <div key={i} onClick={() => setAnswers(a => ({ ...a, [q.id]: i }))}
                className="glass-card"
                style={{ padding: '14px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', borderColor: answers[q.id] === i ? 'var(--primary)' : 'var(--glass-border)', background: answers[q.id] === i ? 'rgba(99,102,241,0.2)' : 'var(--bg-glass)' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid', borderColor: answers[q.id] === i ? 'var(--primary)' : 'var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>{String.fromCharCode(65 + i)}</div>
                <span>{opt}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="btn btn-secondary" onClick={() => setQIdx(i => Math.max(0, i - 1))} disabled={qIdx === 0}>← Prev</button>
            {qIdx < quiz.length - 1
              ? <button className="btn btn-primary" onClick={() => setQIdx(i => i + 1)}>Next →</button>
              : <button className="btn btn-success" onClick={() => setSubmitted(true)}>Submit Quiz ✓</button>
            }
          </div>
        </div>
      )}

      {!loading && quiz.length > 0 && submitted && (
        <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>{score === quiz.length ? '🏆' : score >= quiz.length / 2 ? '👍' : '📚'}</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>Score: {score}/{quiz.length}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{score === quiz.length ? 'Perfect! Excellent preparation!' : 'Keep studying and retake the quiz!'}</p>
          <div style={{ textAlign: 'left', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {quiz.map(qz => {
              const userAns = answers[qz.id];
              const isCorrect = userAns === qz.correct;
              return (
                <div key={qz.id} style={{ padding: '14px', borderRadius: '8px', background: isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)', border: `1px solid ${isCorrect ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'}` }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '6px' }}>{isCorrect ? '✅' : '❌'} {qz.question}</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>💡 {qz.explanation}</p>
                </div>
              );
            })}
          </div>
          <button className="btn btn-primary" onClick={() => { setAnswers({}); setQIdx(0); setSubmitted(false); }}><RotateCcw size={16} /> Retake Quiz</button>
        </div>
      )}
    </div>
  );
}

/* ---- AI Summary ---- */
function SummaryTab({ addToast }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    if (!text.trim()) { addToast('Please enter or paste some note text first.', 'error'); return; }
    setLoading(true);
    try {
      const res = await api.post('/ai/summary', { title: 'Study Note', textContent: text });
      setResult(res.data);
      addToast('AI Summary generated!', 'success');
    } catch {
      addToast('AI summary failed.', 'error');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '14px' }}>✨ AI Note Summarizer</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px' }}>Paste your study notes below to extract key concepts and bullet points for quick exam revision.</p>
        <textarea className="form-textarea" rows={6} placeholder="Paste your study note content here... e.g. 'Normalization in DBMS is the process of organizing a database...'" value={text} onChange={e => setText(e.target.value)} style={{ marginBottom: '12px' }} />
        <button className="btn btn-primary" onClick={handleSummarize} disabled={loading}>{loading ? 'Analyzing...' : '✨ Generate AI Summary'}</button>

        {result && (
          <div style={{ marginTop: '24px', padding: '20px', background: 'rgba(99,102,241,0.1)', border: '1px solid var(--primary-glow)', borderRadius: '12px' }}>
            <h4 style={{ color: 'var(--accent-amber)', marginBottom: '10px' }}>📋 Summary for "{result.title}"</h4>
            <p style={{ marginBottom: '14px', fontSize: '0.92rem' }}>{result.coreConcept}</p>
            <h5 style={{ fontWeight: 700, marginBottom: '8px', fontSize: '0.9rem' }}>Key Revision Points:</h5>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem' }}>
              {result.bullets?.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Voice Notes ---- */
function VoiceTab({ addToast }) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  const toggle = () => {
    if (!recording) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { addToast('Speech Recognition not supported in this browser. Use Chrome.', 'warning'); return; }
      const r = new SR();
      r.continuous = true; r.interimResults = true; r.lang = 'en-US';
      r.onresult = (e) => {
        let t = '';
        for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
        setTranscript(t);
      };
      r.start();
      recognitionRef.current = r;
      setRecording(true);
    } else {
      recognitionRef.current?.stop();
      setRecording(false);
      addToast('Voice note recorded!', 'success');
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '8px' }}>🎙️ Speech-to-Text Voice Recorder</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '28px' }}>Record lecture audio and convert to text in real-time using Web Speech API (Chrome recommended).</p>
        <button onClick={toggle} style={{
          width: '90px', height: '90px', borderRadius: '50%', border: 'none', cursor: 'pointer', marginBottom: '20px',
          background: recording ? 'linear-gradient(135deg, #f43f5e, #e11d48)' : 'linear-gradient(135deg, var(--primary), var(--secondary))',
          color: '#fff', fontSize: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto',
          boxShadow: recording ? '0 0 0 10px rgba(244,63,94,0.2)' : '0 0 20px var(--primary-glow)',
          animation: recording ? 'pulse 1.5s infinite' : 'none',
        }}>
          {recording ? <MicOff size={34} /> : <Mic size={34} />}
        </button>
        <p style={{ fontWeight: 600, marginBottom: '16px', color: recording ? 'var(--accent-rose)' : 'var(--text-muted)' }}>
          {recording ? '🔴 Recording... Speak into your microphone' : 'Click to start recording'}
        </p>
        <textarea className="form-textarea" rows={5} placeholder="Transcribed speech will appear here in real-time..." value={transcript} onChange={e => setTranscript(e.target.value)} />
      </div>
    </div>
  );
}

/* ---- AI Chat ---- */
function ChatTab() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: '👋 Hi! I am your AI Study Assistant powered by Google Gemini. Ask me anything about your engineering subjects!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages(m => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/ai/chat', { query: text });
      setMessages(m => [...m, { role: 'bot', text: res.data.reply }]);
    } catch {
      setMessages(m => [...m, { role: 'bot', text: 'Sorry, I could not process your request. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '520px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', background: 'linear-gradient(135deg,var(--primary),var(--secondary))', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bot size={22} />
          <div>
            <div style={{ fontWeight: 700 }}>AI Study Assistant</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>Powered by Google Gemini</div>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ maxWidth: '82%', padding: '10px 14px', borderRadius: '14px', fontSize: '0.9rem', lineHeight: 1.5, alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', background: msg.role === 'user' ? 'var(--primary)' : 'var(--bg-glass)', border: msg.role === 'bot' ? '1px solid var(--glass-border)' : 'none', color: msg.role === 'user' ? '#fff' : 'var(--text-main)' }} className={msg.role === 'bot' ? 'markdown-body' : ''}>
              {msg.role === 'bot' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
            </div>
          ))}
          {loading && <div style={{ alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.88rem', padding: '10px 14px', background: 'var(--bg-glass)', borderRadius: '14px', border: '1px solid var(--glass-border)' }}>⏳ Thinking...</div>}
          <div ref={bottomRef} />
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '10px' }}>
          <input className="form-input" placeholder="Ask about Normalization, Deadlock, CPU Scheduling..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} style={{ flex: 1 }} />
          <button className="btn btn-primary btn-sm" onClick={send} disabled={loading || !input.trim()}><Send size={16} /></button>
        </div>
      </div>
    </div>
  );
}

function Spinner() {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px' }}>
    <div style={{ width: '30px', height: '30px', border: '3px solid var(--glass-border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
  </div>;
}
