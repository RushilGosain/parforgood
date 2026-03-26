import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const tierLabel = { five_match: '🏆 Jackpot', four_match: '🥇 4-Match', three_match: '🥉 3-Match' };
const statusColor = { pending: 'var(--gold)', approved: 'var(--lime)', rejected: 'var(--coral)', paid: 'var(--lime)' };

export default function AdminWinners() {
  const [winners, setWinners] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [verifying, setVerifying] = useState(null);

  const load = (s = '') => { setLoading(true); api.winners.adminAll(s).then(setWinners).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  async function verify(id, decision) {
    setVerifying(id);
    try {
      await api.winners.verify(id, { decision, admin_note: note });
      toast.success(`Winner ${decision}`);
      setNote(''); load(statusFilter);
    } catch (err) { toast.error(err.message); } finally { setVerifying(null); }
  }

  async function markPaid(id) {
    try { await api.winners.pay(id); toast.success('Marked as paid'); load(statusFilter); }
    catch (err) { toast.error(err.message); }
  }

  const pending = winners.filter(w => w.payment_status === 'pending');
  const approved = winners.filter(w => w.payment_status === 'approved');
  const paid = winners.filter(w => w.payment_status === 'paid');

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Winners Management</h1><p>Verify submissions and track payouts.</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {[['Total', winners.length, 'var(--paper)'], ['Pending Review', pending.length, 'var(--gold)'], ['Approved', approved.length, 'var(--lime)'], ['Paid', paid.length, 'var(--lime)']].map(([label, val, color]) => (
          <div key={label} className="card">
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.4rem' }}>{label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '.8rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[['', 'All'], ['pending', 'Pending'], ['approved', 'Approved'], ['paid', 'Paid'], ['rejected', 'Rejected']].map(([val, label]) => (
          <button key={val} className={`btn btn-sm ${statusFilter === val ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setStatusFilter(val); load(val); }}>{label}</button>
        ))}
      </div>

      <div className="card">
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : winners.length === 0 ? (
          <div className="empty-state"><div className="icon">🏆</div><h3>No winners found</h3></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Member</th><th>Draw</th><th>Tier</th><th>Prize</th><th>Status</th><th>Proof</th><th>Actions</th></tr></thead>
              <tbody>
                {winners.map(w => (
                  <tr key={w.id}>
                    <td>
                      <div style={{ fontWeight: 500, fontSize: '.88rem' }}>{w.profiles?.full_name || '—'}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '.72rem', color: 'var(--muted)' }}>{w.profiles?.email}</div>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '.82rem' }}>{w.draws ? format(new Date(w.draws.month), 'MMM yyyy') : '—'}</td>
                    <td>{tierLabel[w.win_tier]}</td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--lime)' }}>£{Number(w.prize_amount).toFixed(2)}</span></td>
                    <td><span style={{ fontSize: '.8rem', color: statusColor[w.payment_status] }}>{w.payment_status}</span></td>
                    <td>
                      {w.proof_url ? (
                        <a href={w.proof_url} target="_blank" rel="noopener" className="btn btn-sm btn-secondary" style={{ fontSize: '.72rem' }}>View Proof ↗</a>
                      ) : <span style={{ color: 'var(--muted)', fontSize: '.8rem' }}>Not submitted</span>}
                    </td>
                    <td>
                      {w.payment_status === 'pending' && w.proof_url && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
                          <input className="form-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Note (optional)" style={{ fontSize: '.75rem', padding: '.4rem .7rem' }} />
                          <div style={{ display: 'flex', gap: '.4rem' }}>
                            <button className="btn btn-sm btn-primary" onClick={() => verify(w.id, 'approved')} disabled={verifying === w.id} style={{ fontSize: '.72rem' }}>✓ Approve</button>
                            <button className="btn btn-sm btn-danger" onClick={() => verify(w.id, 'rejected')} disabled={verifying === w.id} style={{ fontSize: '.72rem' }}>✕ Reject</button>
                          </div>
                        </div>
                      )}
                      {w.payment_status === 'approved' && (
                        <button className="btn btn-sm btn-primary" onClick={() => markPaid(w.id)} style={{ fontSize: '.72rem' }}>💸 Mark Paid</button>
                      )}
                      {(w.payment_status === 'paid' || w.payment_status === 'rejected') && (
                        <span style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{w.payment_status === 'paid' ? `Paid ${w.paid_at ? format(new Date(w.paid_at), 'dd MMM') : ''}` : `Rejected${w.admin_note ? ': ' + w.admin_note : ''}`}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
