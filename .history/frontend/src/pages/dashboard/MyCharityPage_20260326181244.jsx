import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

export default function MyCharityPage() {
  const [sub, setSub] = useState(null);
  const [charities, setCharities] = useState([]);
  const [form, setForm] = useState({ charityId: '', charityPct: 10 });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  async function load() {
    try {
      const [s, c] = await Promise.all([
        api.subscriptions.my(),
        api.charities.list()
      ]);

      setSub(s || null);
      setCharities(c || []);

      if (s) {
        setForm({
          charityId: s.charity_id || '',
          charityPct: s.charity_pct || 10
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  load();
}, []);

  async function handleSave(e) {
    e.preventDefault();
    if (form.charityPct < 10) return toast.error('Minimum 10% charity contribution');
    setSaving(true);
    try {
      await api.subscriptions.updateCharity(form);
      toast.success('Charity settings updated!');
      const updated = await api.subscriptions.my();
      setSub(updated);
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="spinner" /></div>;

  const monthlyContrib = sub ? (sub.amount_pence / 100) * (form.charityPct / 100) : 0;

  return (
    <div className="fade-up">
      <div className="page-header"><h1>My Charity</h1><p>Choose who benefits from your subscription — and how much.</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
        <form onSubmit={handleSave}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Select Charity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {charities.map(c => (
                <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.2rem', border: `1px solid ${form.charityId === c.id ? 'var(--lime)' : 'var(--border)'}`, borderRadius: 12, cursor: 'pointer', background: form.charityId === c.id ? 'rgba(184,224,74,.06)' : 'transparent' }}>
                  <input type="radio" name="charity" value={c.id} checked={form.charityId === c.id} onChange={() => setForm(f => ({ ...f, charityId: c.id }))} style={{ accentColor: 'var(--lime)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '.9rem', color: 'var(--paper)', fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.2rem' }}>{c.description}</div>
                  </div>
                  {c.is_featured && <span className="badge badge-gold" style={{ fontSize: '.62rem' }}>Featured</span>}
                </label>
              ))}
            </div>
          </div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1rem' }}>Contribution Percentage</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <input type="range" min="10" max="100" step="5" value={form.charityPct} onChange={e => setForm(f => ({ ...f, charityPct: parseInt(e.target.value) }))} style={{ flex: 1, accentColor: 'var(--lime)' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--lime)', minWidth: 60 }}>{form.charityPct}%</div>
            </div>
            <div style={{ fontSize: '.82rem', color: 'var(--muted)', marginTop: '.8rem' }}>Minimum 10% · Maximum 100%</div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || !sub}>{saving ? 'Saving…' : 'Save Charity Settings'}</button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ borderColor: 'rgba(201,168,76,.3)', background: 'rgba(201,168,76,.06)' }}>
            <div style={{ fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '.6rem' }}>Your Monthly Impact</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: 'var(--gold)' }}>£{monthlyContrib.toFixed(2)}</div>
            <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.3rem' }}>goes to charity every {sub?.plan === 'yearly' ? 'year' : 'month'}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '1rem' }}>How it works</div>
            {[['10% minimum', 'Required for platform participation'], ['You choose more', 'Slide to 20%, 50%, even 100%'], ['Auto-deducted', 'No extra action needed each month'], ['Transparent', 'Full donation history in reports']].map(([t, d]) => (
              <div key={t} style={{ display: 'flex', gap: '.8rem', marginBottom: '.8rem' }}>
                <span style={{ color: 'var(--lime)', flexShrink: 0 }}>✓</span>
                <div><div style={{ fontSize: '.84rem', color: 'var(--paper)', fontWeight: 500 }}>{t}</div><div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{d}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
