import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

function StatWidget({ label, value, sub, color = 'var(--lime)', icon }) {
  return (
    <div className="card" style={{ borderColor: `${color}33` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.5rem' }}>{label}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', color }}>{value}</div>
          {sub && <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.3rem' }}>{sub}</div>}
        </div>
        <div style={{ fontSize: '1.8rem', opacity: .4 }}>{icon}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.admin.summary(), api.admin.revenue()])
      .then(([s, r]) => { setSummary(s); setRevenue(r); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Admin Dashboard</h1><p>Platform overview — real-time stats.</p></div>
        <div style={{ display: 'flex', gap: '.8rem' }}>
          <Link to="/admin/draws" className="btn btn-primary btn-sm">Run Draw →</Link>
          <Link to="/admin/winners" className="btn btn-secondary btn-sm">Review Winners</Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatWidget label="Total Users" value={summary?.total_users || 0} icon="👥" color="var(--paper)" />
        <StatWidget label="Active Subs" value={summary?.active_subs || 0} sub={`£${Number(summary?.monthly_revenue || 0).toFixed(2)} MRR`} icon="💳" color="var(--lime)" />
        <StatWidget label="Total Donated" value={`£${Number(summary?.total_donated || 0).toLocaleString()}`} icon="💚" color="var(--gold)" />
        <StatWidget label="Prizes Paid" value={`£${Number(summary?.total_prizes_paid || 0).toLocaleString()}`} sub={`${summary?.total_winners_paid || 0} winners`} icon="🏆" color="var(--coral)" />
      </div>

      {revenue && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="card">
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '1rem' }}>Subscription Split</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Monthly</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--paper)' }}>{revenue.monthly_count}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Yearly</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--paper)' }}>{revenue.yearly_count}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '.8rem' }}>
                <span style={{ fontSize: '.85rem', color: 'var(--muted)' }}>MRR</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--lime)' }}>£{Number(revenue.mrr).toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '1rem' }}>This Period</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Charity Pool</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>£{Number(revenue.total_charity).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Prize Pool</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--lime)' }}>£{Number(revenue.total_prize_pool).toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="card" style={{ borderColor: 'rgba(184,224,74,.2)', background: 'rgba(184,224,74,.04)' }}>
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '1rem' }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.7rem' }}>
              <Link to="/admin/draws" className="btn btn-primary btn-sm" style={{ justifyContent: 'flex-start' }}>🎰 Run / Simulate Draw</Link>
              <Link to="/admin/winners?status=pending" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>🏆 Review Pending Winners</Link>
              <Link to="/admin/charities" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>💚 Manage Charities</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
