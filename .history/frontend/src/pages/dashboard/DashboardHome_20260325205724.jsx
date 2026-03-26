import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { format, differenceInDays } from 'date-fns';

function StatCard({ label, value, sub, accent = 'var(--lime)' }) {
  return (
    <div className="card">
      <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.6rem' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: accent }}>{value}</div>
      {sub && <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.3rem' }}>{sub}</div>}
    </div>
  );
}

export default function DashboardHome() {
  const { profile } = useAuth();
  const [sub, setSub] = useState(null);
  const [scores, setScores] = useState([]);
  const [upcoming, setUpcoming] = useState(null);
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.subscriptions.my(), api.scores.list(), api.draws.upcoming(), api.winners.my()])
      .then(([s, sc, u, w]) => { setSub(s); setScores(sc); setUpcoming(u); setWinners(w); })
      .finally(() => setLoading(false));
  }, []);

  const totalWon = winners.reduce((s, w) => s + parseFloat(w.prize_amount || 0), 0);
  const pendingWin = winners.find(w => w.payment_status === 'pending' || w.payment_status === 'approved');
  const daysLeft = upcoming ? differenceInDays(new Date(upcoming.month), new Date()) + 30 : null;

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1>Hey, {profile?.full_name?.split(' ')[0] || 'Golfer'} 👋</h1>
        <p>{sub?.status === 'active' ? 'Your subscription is active. You\'re in the next draw.' : 'Subscribe to enter draws and support charity.'}</p>
      </div>

      {!sub && (
        <div className="card" style={{ borderColor: 'rgba(184,224,74,.4)', background: 'rgba(184,224,74,.06)', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)' }}>You don't have an active subscription</div>
            <div style={{ fontSize: '.85rem', color: 'var(--muted)', marginTop: '.3rem' }}>Subscribe to enter draws and support your charity</div>
          </div>
          <Link to="/pricing" className="btn btn-primary">Subscribe Now →</Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <StatCard label="Subscription" value={sub ? sub.plan.charAt(0).toUpperCase() + sub.plan.slice(1) : '—'} sub={sub?.status === 'active' ? <><span className="live-dot" style={{ marginRight: 5 }} />Active · renews {format(new Date(sub.current_period_end), 'dd MMM yyyy')}</> : 'Not subscribed'} />
        <StatCard label="Next Draw" value={upcoming ? format(new Date(upcoming.month), 'MMM yyyy') : '—'} sub={upcoming ? `~${daysLeft > 0 ? daysLeft : 0} days away · Pool: £${Number(upcoming.total_pool || 0).toLocaleString()}` : 'No upcoming draw'} accent="var(--gold)" />
        <StatCard label="Total Won" value={`£${totalWon.toFixed(2)}`} sub={`${winners.length} draw win${winners.length !== 1 ? 's' : ''}`} accent="var(--coral)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)' }}>My Scores</div>
            <Link to="/dashboard/scores" style={{ fontSize: '.75rem', color: 'var(--lime)', letterSpacing: '.1em', textTransform: 'uppercase' }}>Edit →</Link>
          </div>
          {scores.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '.85rem' }}>
              No scores yet. <Link to="/dashboard/scores" style={{ color: 'var(--lime)' }}>Add your first score →</Link>
            </div>
          ) : scores.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '.7rem 0', borderBottom: i < scores.length - 1 ? '1px solid var(--border)' : 'none' }}>
              {i === 0 && <span className="badge badge-lime" style={{ fontSize: '.65rem' }}>Latest</span>}
              <div style={{ flex: 1, fontSize: '.82rem', color: 'var(--muted)' }}>{format(new Date(s.played_on), 'dd MMM yyyy')}</div>
              <div className="score-num">{s.score_value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.6rem' }}>My Charity</div>
            {sub?.charities ? (
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)' }}>{sub.charities.name}</div>
                <div style={{ fontSize: '.8rem', color: 'var(--gold)', marginTop: '.3rem' }}>Contributing {sub.charity_pct}% · £{Number(sub.charity_contribution || 0).toFixed(2)}/period</div>
              </div>
            ) : <Link to="/dashboard/charity" style={{ color: 'var(--lime)', fontSize: '.85rem' }}>Select a charity →</Link>}
          </div>

          {pendingWin && (
            <div className="card" style={{ borderColor: 'rgba(201,168,76,.3)', background: 'rgba(201,168,76,.06)' }}>
              <div style={{ fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '.5rem' }}>🏆 Prize Pending</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)' }}>£{Number(pendingWin.prize_amount).toFixed(2)}</div>
              <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.3rem' }}>{pendingWin.payment_status === 'pending' ? 'Upload proof to claim' : 'Approved — awaiting payment'}</div>
              <Link to="/dashboard/winnings" className="btn btn-sm btn-primary" style={{ marginTop: '1rem' }}>Claim Now →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
