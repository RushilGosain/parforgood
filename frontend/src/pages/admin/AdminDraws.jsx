import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminDraws() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simResult, setSimResult] = useState(null);
  const [publishing, setPublishing] = useState(null);
  const [simulating, setSimulating] = useState(null);
  const [newDraw, setNewDraw] = useState({ month: '', draw_type: 'random' });
  const [creating, setCreating] = useState(false);

  const load = () => api.draws.adminAll().then(setDraws).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function createDraw(e) {
    e.preventDefault();
    if (!newDraw.month) return toast.error('Select a month');
    setCreating(true);
    try {
      await api.draws.create({ ...newDraw, month: newDraw.month + '-01' });
      toast.success('Draw created!');
      setNewDraw({ month: '', draw_type: 'random' });
      load();
    } catch (err) { toast.error(err.message); } finally { setCreating(false); }
  }

  async function simulate(id, draw_type) {
    setSimulating(id);
    try {
      const result = await api.draws.simulate(id, { draw_type });
      setSimResult({ id, ...result });
      toast.success('Simulation complete — review before publishing');
    } catch (err) { toast.error(err.message); } finally { setSimulating(null); }
  }

  async function publish(id, draw_type) {
    if (!confirm('Publish this draw? This cannot be undone.')) return;
    setPublishing(id);
    try {
      const result = await api.draws.publish(id, { draw_type });
      toast.success(`Draw published! Winners: ${result.winners.five_match.count + result.winners.four_match.count + result.winners.three_match.count}`);
      setSimResult(null);
      load();
    } catch (err) { toast.error(err.message); } finally { setPublishing(null); }
  }

  const statusColor = { scheduled: 'var(--gold)', simulation: 'var(--lime)', published: 'var(--lime)', cancelled: 'var(--coral)' };

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Draw Engine</h1><p>Create, simulate, and publish monthly draws.</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '2rem' }}>
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '1.2rem' }}>Create New Draw</h3>
            <form onSubmit={createDraw}>
              <div className="form-group">
                <label className="form-label">Month</label>
                <input className="form-input" type="month" value={newDraw.month} onChange={e => setNewDraw(f => ({ ...f, month: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Draw Type</label>
                <select className="form-input form-select" value={newDraw.draw_type} onChange={e => setNewDraw(f => ({ ...f, draw_type: e.target.value }))}>
                  <option value="random">Random (standard lottery)</option>
                  <option value="algorithmic">Algorithmic (weighted by score frequency)</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={creating}>{creating ? 'Creating…' : 'Create Draw'}</button>
            </form>
          </div>

          {simResult && (
            <div className="card" style={{ borderColor: 'rgba(184,224,74,.4)', background: 'rgba(184,224,74,.05)' }}>
              <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--lime)', marginBottom: '1rem' }}>🎯 Simulation Result</div>
              <div style={{ display: 'flex', gap: '.4rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {simResult.drawnNumbers?.map(n => (
                  <div key={n} style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(184,224,74,.2)', border: '2px solid var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '.85rem', color: 'var(--lime)', fontWeight: 700 }}>{n}</div>
                ))}
              </div>
              {['five_match', 'four_match', 'three_match'].map(tier => {
                const t = simResult.winners?.[tier];
                return t ? <div key={tier} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', marginBottom: '.4rem' }}>
                  <span style={{ color: 'var(--muted)' }}>{tier.replace('_', ' ')}</span>
                  <span style={{ color: t.count > 0 ? 'var(--lime)' : 'var(--muted)' }}>{t.count} winner{t.count !== 1 ? 's' : ''}{t.prize ? ` · £${Number(t.prize).toFixed(2)}` : ''}</span>
                </div> : null;
              })}
              <div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.5rem' }}>Jackpot rolls over: {simResult.jackpotRolledOver ? '✅ Yes' : '❌ No'}</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem', width: '100%' }} onClick={() => publish(simResult.id, 'random')} disabled={publishing === simResult.id}>
                {publishing === simResult.id ? 'Publishing…' : '🚀 Publish This Draw'}
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>All Draws</h3>
          {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Month</th><th>Type</th><th>Status</th><th>Pool</th><th>Winners</th><th>Actions</th></tr></thead>
                <tbody>
                  {draws.map(d => (
                    <tr key={d.id}>
                      <td style={{ fontWeight: 500 }}>{format(new Date(d.month), 'MMMM yyyy')}</td>
                      <td><span className="badge badge-muted">{d.draw_type}</span></td>
                      <td><span style={{ fontSize: '.8rem', color: statusColor[d.status] || 'var(--muted)' }}>{d.status}</span></td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--lime)' }}>£{Number(d.total_pool || 0).toLocaleString()}</td>
                      <td>
                        {d.drawn_numbers ? (
                          <div style={{ display: 'flex', gap: '.3rem' }}>
                            {d.drawn_numbers.map(n => <div key={n} style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(184,224,74,.15)', border: '1px solid var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '.65rem', color: 'var(--lime)' }}>{n}</div>)}
                          </div>
                        ) : '—'}
                      </td>
                      <td>
                        {d.status === 'scheduled' && (
                          <div style={{ display: 'flex', gap: '.5rem' }}>
                            <button className="btn btn-sm btn-secondary" onClick={() => simulate(d.id, d.draw_type)} disabled={simulating === d.id}>{simulating === d.id ? '…' : '🔍 Simulate'}</button>
                            <button className="btn btn-sm btn-primary" onClick={() => publish(d.id, d.draw_type)} disabled={publishing === d.id}>{publishing === d.id ? '…' : '🚀 Publish'}</button>
                          </div>
                        )}
                        {d.status === 'simulation' && (
                          <button className="btn btn-sm btn-primary" onClick={() => publish(d.id, d.draw_type)} disabled={publishing === d.id}>{publishing === d.id ? '…' : '🚀 Publish'}</button>
                        )}
                        {d.status === 'published' && <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>Published {format(new Date(d.published_at), 'dd MMM')}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
