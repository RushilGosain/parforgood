import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#b8e04a', '#c9a84c', '#e05c3a', '#4a6741', '#7a7060'];

export default function AdminReports() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [charityReport, setCharityReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.admin.summary(), api.admin.revenue(), api.admin.charityReport()])
      .then(([s, r, c]) => { setSummary(s); setRevenue(r); setCharityReport(c); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><div className="spinner" /></div>;

  const planData = revenue ? [
    { name: 'Monthly', value: revenue.monthly_count },
    { name: 'Yearly', value: revenue.yearly_count },
  ] : [];

  const charityData = charityReport.map(c => ({ name: c.charity?.name?.split(' ')[0] || '—', total: c.total }));

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '.8rem 1rem', fontSize: '.82rem', color: 'var(--paper)' }}>
        <div style={{ fontWeight: 500 }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ color: p.color }}>£{Number(p.value).toFixed(2)}</div>)}
      </div>
    );
  };

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Reports & Analytics</h1><p>Platform performance and impact overview.</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {[
          ['Total Users', summary?.total_users, 'var(--paper)'],
          ['Active Subs', summary?.active_subs, 'var(--lime)'],
          ['Total Donated', `£${Number(summary?.total_donated || 0).toLocaleString()}`, 'var(--gold)'],
          ['Prizes Paid Out', `£${Number(summary?.total_prizes_paid || 0).toLocaleString()}`, 'var(--coral)'],
        ].map(([label, val, color]) => (
          <div key={label} className="card">
            <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.4rem' }}>{label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div className="card">
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Charity Donation Breakdown</div>
          {charityData.length === 0 ? <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>No donation data yet</div> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={charityData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#7a7060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#7a7060', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `£${v}`} />
                <Tooltip content={customTooltip} />
                <Bar dataKey="total" fill="#c9a84c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card">
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Subscription Plan Split</div>
          {planData.every(d => d.value === 0) ? <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>No subscription data yet</div> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie data={planData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={0}>
                    {planData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(val, name) => [val, name]} contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, fontSize: '.82rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
                {planData.map((d, i) => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '.7rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i], flexShrink: 0 }} />
                    <div style={{ fontSize: '.84rem', color: 'var(--muted)' }}>{d.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '.84rem', color: 'var(--paper)', marginLeft: 'auto' }}>{d.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Revenue Breakdown</div>
        {revenue && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem' }}>
            {[
              ['Monthly MRR', `£${Number(revenue.mrr).toFixed(2)}`, 'var(--lime)'],
              ['Monthly Plan Subs', revenue.monthly_count, 'var(--paper)'],
              ['Yearly Plan Subs', revenue.yearly_count, 'var(--paper)'],
              ['Total Charity Pool', `£${Number(revenue.total_charity).toFixed(2)}`, 'var(--gold)'],
            ].map(([label, val, color]) => (
              <div key={label} style={{ padding: '1rem', background: 'rgba(255,255,255,.03)', borderRadius: 12, borderLeft: `3px solid ${color}` }}>
                <div style={{ fontSize: '.7rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.4rem' }}>{label}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color }}>{val}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
