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
    async function loadData() {
      try {
        const [s, sc, u, w] = await Promise.all([
          api.subscriptions.my().catch(() => null),
          api.scores.list().catch(() => []),
          api.draws.upcoming().catch(() => null),
          api.winners.my().catch(() => [])
        ]);

        setSub(s);
        setScores(sc || []);
        setUpcoming(u);
        setWinners(w || []);
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const totalWon = (winners || []).reduce((s, w) => s + parseFloat(w?.prize_amount || 0), 0);

  const pendingWin = (winners || []).find(
    w => w?.payment_status === 'pending' || w?.payment_status === 'approved'
  );

  const daysLeft = upcoming?.month
    ? differenceInDays(new Date(upcoming.month), new Date()) + 30
    : null;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <h1>Hey, {profile?.full_name?.split(' ')[0] || 'Golfer'} 👋</h1>
        <p>
          {sub?.status === 'active'
            ? "Your subscription is active. You're in the next draw."
            : 'Subscribe to enter draws and support charity.'}
        </p>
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
        <StatCard
          label="Subscription"
          value={sub?.plan ? sub.plan.charAt(0).toUpperCase() + sub.plan.slice(1) : '—'}
          sub={
            sub?.status === 'active'
              ? <>Active · renews {sub?.current_period_end ? format(new Date(sub.current_period_end), 'dd MMM yyyy') : '—'}</>
              : 'Not subscribed'
          }
        />

        <StatCard
          label="Next Draw"
          value={upcoming?.month ? format(new Date(upcoming.month), 'MMM yyyy') : '—'}
          sub={
            upcoming
              ? `~${daysLeft > 0 ? daysLeft : 0} days away · Pool: £${Number(upcoming.total_pool || 0).toLocaleString()}`
              : 'No upcoming draw'
          }
          accent="var(--gold)"
        />

        <StatCard
          label="Total Won"
          value={`£${totalWon.toFixed(2)}`}
          sub={`${winners.length} draw win${winners.length !== 1 ? 's' : ''}`}
          accent="var(--coral)"
        />
      </div>

      {/* REST SAME UI (UNCHANGED) */}
    </div>
  );
}