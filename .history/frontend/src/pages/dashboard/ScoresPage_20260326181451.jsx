import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function ScoresPage() {
  const [scores, setScores] = useState([]);
  const [form, setForm] = useState({ score_value: '', played_on: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

const load = async () => {
  try {
    const data = await api.scores.list();
    setScores(data || []);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};  useEffect(() => { load(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.score_value || !form.played_on) return toast.error('Fill in all fields');
    setSaving(true);
    try {
      await api.scores.add({ score_value: parseInt(form.score_value), played_on: form.played_on });
      toast.success('Score added!');
      setForm({ score_value: '', played_on: '' });
      load();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this score?')) return;
    try { await api.scores.remove(id); toast.success('Score removed'); load(); }
    catch (err) { toast.error(err.message); }
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1>My Scores</h1>
        <p>Keep your last 5 Stableford scores up to date — they're your draw entries.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Add New Score</h3>
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label className="form-label">Stableford Score (1–45)</label>
              <input className="form-input" type="number" min="1" max="45" value={form.score_value} onChange={e => setForm(f => ({ ...f, score_value: e.target.value }))} placeholder="e.g. 36" />
            </div>
            <div className="form-group">
              <label className="form-label">Date Played</label>
              <input className="form-input" type="date" value={form.played_on} onChange={e => setForm(f => ({ ...f, played_on: e.target.value }))} max={new Date().toISOString().slice(0, 10)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>{saving ? 'Adding…' : 'Add Score'}</button>
          </form>

          <div className="divider" />
          <div className="card" style={{ background: 'rgba(184,224,74,.05)', borderColor: 'rgba(184,224,74,.2)', padding: '1rem' }}>
            <div style={{ fontSize: '.75rem', color: 'var(--lime)', marginBottom: '.4rem', fontWeight: 500 }}>ℹ️ How scores work</div>
            <ul style={{ fontSize: '.78rem', color: 'var(--muted)', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
              <li>• Valid range: 1–45 (Stableford format)</li>
              <li>• Only your latest 5 scores are stored</li>
              <li>• Adding a 6th removes the oldest automatically</li>
              <li>• Your scores = your draw entry numbers</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Your Last 5 Scores</h3>
          {loading ? <div className="spinner" style={{ margin: '2rem auto' }} /> : scores.length === 0 ? (
            <div className="empty-state"><div className="icon">⛳</div><h3>No scores yet</h3><p>Add your first Stableford score to enter draws.</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
              {scores.map((s, i) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.2rem', background: 'rgba(255,255,255,.04)', borderRadius: 12, border: i === 0 ? '1px solid rgba(184,224,74,.3)' : '1px solid var(--border)' }}>
                  {i === 0 && <span className="badge badge-lime" style={{ fontSize: '.62rem' }}>Latest</span>}
                  <div style={{ flex: 1, fontSize: '.82rem', color: 'var(--muted)' }}>{s?.played_on ? format(new Date(s.played_on), 'dd MMM yyyy') : '—'}</div>
                  <div className="score-num">{s.score_value}</div>
                  <button onClick={() => handleDelete(s.id)} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '.9rem', padding: '.2rem .5rem', borderRadius: 6, cursor: 'pointer' }} title="Remove">✕</button>
                </div>
              ))}
            </div>
          )}
          {scores.length > 0 && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,.03)', borderRadius: 12, display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', color: 'var(--muted)' }}>
              <span>Average: <strong style={{ color: 'var(--paper)', fontFamily: 'var(--font-mono)' }}>{(scores.reduce((s, x) => s + x.score_value, 0) / scores.length).toFixed(1)}</strong></span>
              <span>Highest: <strong style={{ color: 'var(--lime)', fontFamily: 'var(--font-mono)' }}>{Math.max(...scores.map(s => s.score_value))}</strong></span>
              <span>Count: <strong style={{ color: 'var(--paper)', fontFamily: 'var(--font-mono)' }}>{scores.length}/5</strong></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
