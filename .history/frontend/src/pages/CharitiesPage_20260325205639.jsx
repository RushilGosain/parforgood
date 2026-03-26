import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';

export default function CharitiesPage() {
  const [charities, setCharities] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.charities.list().then(setCharities).finally(() => setLoading(false));
  }, []);

  const filtered = charities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ padding: '10rem 4rem 7rem', maxWidth: 1100, margin: '0 auto' }}>
        <div className="page-header">
          <h1>Our Charities</h1>
          <p>Every subscription directly funds one of these causes. You choose who benefits.</p>
        </div>
        <input className="form-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search charities…" style={{ maxWidth: 360, marginBottom: '2.5rem' }} />

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="spinner" /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {filtered.map(c => (
              <div key={c.id} className="card card-hover" style={{ position: 'relative' }}>
                {c.is_featured && <span className="badge badge-gold" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>Featured</span>}
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                  {c.name.includes('Cancer') ? '🎗️' : c.name.includes('Heart') ? '❤️' : c.name.includes('Mind') || c.name.includes('Mental') ? '🧠' : c.name.includes('Alzheimer') ? '🧡' : '💛'}
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '.5rem' }}>{c.name}</h3>
                <p style={{ fontSize: '.84rem', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '1.2rem' }}>{c.description}</p>
                {c.total_raised > 0 && <div style={{ fontSize: '.8rem', color: 'var(--lime)' }}>£{c.total_raised.toLocaleString()} raised so far</div>}
                <div style={{ display: 'flex', gap: '.8rem', marginTop: '1.2rem' }}>
                  <Link to="/register" className="btn btn-primary btn-sm">Choose This Charity</Link>
                  {c.website_url && <a href={c.website_url} target="_blank" rel="noopener" className="btn btn-secondary btn-sm">Visit →</a>}
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="empty-state"><div className="icon">🔍</div><h3>No charities found</h3><p>Try a different search term</p></div>}
          </div>
        )}
      </div>
    </div>
  );
}
