import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function PricingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  async function subscribe(plan) {
    if (!user) { navigate('/register'); return; }
    setLoading(plan);
    try {
      const { url } = await api.subscriptions.checkout({ plan, charityPct: 10 });
      window.location.href = url;
    } catch (err) { toast.error(err.message); setLoading(null); }
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ padding: '10rem 4rem 7rem', maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <span className="section-label">Pricing</span>
        <h1 className="section-title">Simple, <em>transparent</em> pricing</h1>
        <p style={{ color: 'var(--muted)', marginTop: '.8rem', marginBottom: '3.5rem' }}>One subscription. Monthly draws. Real charity impact.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', maxWidth: 640, margin: '0 auto' }}>
          {[
            { plan: 'monthly', name: 'Monthly', price: '£9.99', period: 'per month', features: ['All 3 draw tiers', '5-score rolling entry', 'Charity contribution (10%+)', 'Full member dashboard', 'Cancel anytime'], featured: false },
            { plan: 'yearly', name: 'Yearly', price: '£89.99', period: 'per year · save 25%', features: ['Everything in Monthly', 'Priority draw entry', 'Spotlight charity badge', 'Yearly impact report', 'Exclusive winner perks'], featured: true },
          ].map(({ plan, name, price, period, features, featured }) => (
            <div key={plan} className="card" style={{ position: 'relative', overflow: 'hidden', padding: '2.5rem', ...(featured ? { borderColor: 'rgba(184,224,74,.4)', background: 'rgba(184,224,74,.06)' } : {}) }}>
              {featured && <div style={{ position: 'absolute', top: '1.2rem', right: '-2.5rem', background: 'var(--lime)', color: 'var(--ink)', fontSize: '.6rem', fontWeight: 700, letterSpacing: '.12em', padding: '.3rem 3.5rem', transform: 'rotate(45deg)' }}>BEST VALUE</div>}
              <div style={{ fontSize: '.72rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--muted)' }}>{name}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '3.5rem', color: 'var(--paper)', margin: '.4rem 0 .2rem' }}>{price}</div>
              <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginBottom: '1.8rem' }}>{period}</div>
              <ul style={{ listStyle: 'none', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
                {features.map(f => <li key={f} style={{ fontSize: '.85rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '.5rem' }}><span style={{ color: 'var(--lime)', fontWeight: 700 }}>✓</span>{f}</li>)}
              </ul>
              <button className={`btn ${featured ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%' }} onClick={() => subscribe(plan)} disabled={loading === plan}>
                {loading === plan ? 'Redirecting…' : `Subscribe ${name}`}
              </button>
            </div>
          ))}
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '.8rem', marginTop: '2rem' }}>Powered by Stripe · Secure payments · Cancel anytime</p>
      </div>
    </div>
  );
}
