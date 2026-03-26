import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const tierLabels = {
  five_match: '🏆 Jackpot (5-Match)',
  four_match: '🥇 4-Match Win',
  three_match: '🥉 3-Match Win'
};

const statusColors = {
  pending: 'var(--gold)',
  approved: 'var(--lime)',
  rejected: 'var(--coral)',
  paid: 'var(--lime)'
};

export default function WinningsPage() {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [proofModal, setProofModal] = useState(null);
  const [proofUrl, setProofUrl] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.winners.my();
        setWinners(data || []);
      } catch (err) {
        console.error('Winnings error:', err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  async function submitProof(id) {
    if (!proofUrl) return toast.error('Enter your proof URL');

    try {
      await api.winners.proof(id, { proof_url: proofUrl });
      toast.success('Proof submitted! Admin will review shortly.');

      setProofModal(null);
      setProofUrl('');

      const updated = await api.winners.my();
      setWinners(updated || []);
    } catch (err) {
      toast.error(err.message);
    }
  }

  const total = (winners || []).reduce(
    (s, w) => s + parseFloat(w?.prize_amount || 0),
    0
  );

  const paid = (winners || [])
    .filter(w => w?.payment_status === 'paid')
    .reduce((s, w) => s + parseFloat(w?.prize_amount || 0), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1>My Winnings</h1>
        <p>Your prize history and payment status.</p>
      </div>

      {proofModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 460, padding: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Upload Proof of Win</h3>

            <div className="form-group">
              <label className="form-label">Proof URL</label>
              <input
                className="form-input"
                value={proofUrl}
                onChange={e => setProofUrl(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-primary" onClick={() => submitProof(proofModal)}>
                Submit Proof
              </button>
              <button className="btn btn-secondary" onClick={() => setProofModal(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card">
          <div>Total Won</div>
          <div>£{total.toFixed(2)}</div>
        </div>

        <div className="card">
          <div>Total Paid</div>
          <div>£{paid.toFixed(2)}</div>
        </div>

        <div className="card">
          <div>Wins</div>
          <div>{winners.length}</div>
        </div>
      </div>

      {winners.length === 0 ? (
        <div className="card">
          <div>No wins yet</div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Draw</th>
                  <th>Tier</th>
                  <th>Prize</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {winners.map(w => (
                  <tr key={w.id}>
                    <td>
                      {w?.draws?.month
                        ? format(new Date(w.draws.month), 'MMM yyyy')
                        : '—'}
                    </td>

                    <td>{tierLabels[w?.win_tier] || w?.win_tier}</td>

                    <td>£{Number(w?.prize_amount || 0).toFixed(2)}</td>

                    <td>
                      <span
                        className="badge"
                        style={{
                          background: `${statusColors[w?.payment_status]}22`,
                          color: statusColors[w?.payment_status]
                        }}
                      >
                        {w?.payment_status}
                      </span>
                    </td>

                    <td>
                      {w?.payment_status === 'pending' && !w?.proof_url && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => setProofModal(w.id)}
                        >
                          Upload Proof
                        </button>
                      )}

                      {w?.payment_status === 'pending' && w?.proof_url && (
                        <span>Proof submitted</span>
                      )}

                      {w?.payment_status === 'approved' && (
                        <span>Payment pending</span>
                      )}

                      {w?.payment_status === 'paid' && (
                        <span>✓ Paid</span>
                      )}

                      {w?.payment_status === 'rejected' && (
                        <span>
                          Rejected {w?.admin_note ? `: ${w.admin_note}` : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}