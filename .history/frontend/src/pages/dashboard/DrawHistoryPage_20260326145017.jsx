import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';

export default function DrawHistoryPage() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  api.draws.list()
    .then(res => setDraws(res || []))
    .catch(err => console.error(err))
    .finally(() => setLoading(false));
}, []);

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Draw History</h1><p>Past monthly draws and winning numbers.</p></div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="spinner" /></div> : (
        draws.length === 0 ? <div className="card"><div className="empty-state"><div className="icon">🎰</div><h3>No draws yet</h3><p>Draw results will appear here once published.</p></div></div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            {draws.map(d => (
              <div key={d.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
                  <div><h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)' }}>{d?.month ? format(new Date(d.month), 'MMMM yyyy') : '—'}, 'MMMM yyyy')}</h3><div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.2rem' }}>Published {format(new Date(d.published_at), 'dd MMM yyyy')} · {d.active_subs} entries</div></div>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--lime)' }}>£{Number(d.total_pool || 0).toLocaleString()}</div>
                </div>
                <div style={{ display: 'flex', gap: '.5rem' }}>
                  {(d.drawn_numbers || []).map(n => <div key={n} style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(184,224,74,.15)', border: '2px solid var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '.85rem', color: 'var(--lime)', fontWeight: 700 }}>{n}</div>)}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
