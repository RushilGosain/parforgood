import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [userDetail, setUserDetail] = useState(null);

  const load = (q = '') => {
    setLoading(true);
    api.admin.users({ search: q, limit: 50 })
      .then(d => { setUsers(d.users); setTotal(d.total); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  async function openUser(id) {
    const data = await api.admin.user(id);
    setUserDetail(data); setSelected(id);
  }

  const statusColor = s => ({ active: 'var(--lime)', inactive: 'var(--muted)', cancelled: 'var(--coral)', lapsed: 'var(--coral)' }[s] || 'var(--muted)');

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Users</h1><p>{total} total registered users.</p></div>

      {selected && userDetail && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end' }}>
          <div style={{ width: 480, height: '100vh', background: '#0d0d0d', borderLeft: '1px solid var(--border)', padding: '2rem', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--paper)' }}>User Detail</h2>
              <button onClick={() => { setSelected(null); setUserDetail(null); }} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: 'var(--paper)' }}>{userDetail.full_name}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '.78rem', color: 'var(--muted)', marginTop: '.3rem' }}>{userDetail.email}</div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.3rem' }}>Joined {format(new Date(userDetail.created_at), 'dd MMM yyyy')}</div>
              {userDetail.role === 'admin' && <span className="badge badge-gold" style={{ marginTop: '.5rem' }}>Admin</span>}
            </div>
            {userDetail.subscriptions?.[0] && (
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.8rem' }}>Subscription</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Plan</span><span style={{ color: 'var(--paper)' }}>{userDetail.subscriptions[0].plan}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', marginTop: '.5rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Status</span>
                  <span style={{ color: statusColor(userDetail.subscriptions[0].status) }}>{userDetail.subscriptions[0].status}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', marginTop: '.5rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Charity %</span><span style={{ color: 'var(--gold)' }}>{userDetail.subscriptions[0].charity_pct}%</span>
                </div>
              </div>
            )}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.8rem' }}>Scores ({userDetail.scores?.length || 0})</div>
              {userDetail.scores?.length === 0 ? <div style={{ fontSize: '.82rem', color: 'var(--muted)' }}>No scores recorded</div> : (
                userDetail.scores?.slice(0, 5).map(s => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', padding: '.4rem 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--muted)' }}>{format(new Date(s.played_on), 'dd MMM yyyy')}</span>
                    <span className="score-num">{s.score_value}</span>
                  </div>
                ))
              )}
            </div>
            {userDetail.winners?.length > 0 && (
              <div className="card">
                <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.8rem' }}>Wins</div>
                {userDetail.winners.map(w => (
                  <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', padding: '.4rem 0' }}>
                    <span style={{ color: 'var(--muted)' }}>{w.win_tier.replace('_', ' ')}</span>
                    <span style={{ color: 'var(--lime)' }}>£{Number(w.prize_amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '1.5rem' }}>
        <input className="form-input" value={search} onChange={e => { setSearch(e.target.value); if (e.target.value.length === 0 || e.target.value.length > 2) load(e.target.value); }} placeholder="Search by email…" style={{ maxWidth: 360 }} />
      </div>

      <div className="card">
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Plan</th><th>Status</th><th>Charity %</th><th>Joined</th><th></th></tr></thead>
              <tbody>
                {users.map(u => {
                  const sub = u.subscriptions?.[0];
                  return (
                    <tr key={u.id}>
                      <td>{u.full_name || '—'}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '.8rem', color: 'var(--muted)' }}>{u.email}</td>
                      <td>{sub ? <span className="badge badge-muted">{sub.plan}</span> : <span style={{ color: 'var(--muted)', fontSize: '.82rem' }}>—</span>}</td>
                      <td>{sub ? <span style={{ fontSize: '.8rem', color: statusColor(sub.status) }}>{sub.status}</span> : <span style={{ color: 'var(--muted)', fontSize: '.82rem' }}>—</span>}</td>
                      <td>{sub ? <span style={{ color: 'var(--gold)', fontSize: '.82rem' }}>{sub.charity_pct}%</span> : '—'}</td>
                      <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{format(new Date(u.created_at), 'dd MMM yyyy')}</td>
                      <td><button className="btn btn-sm btn-secondary" onClick={() => openUser(u.id)}>View</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
