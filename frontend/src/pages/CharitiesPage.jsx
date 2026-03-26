import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';

export default function CharitiesPage() {
  const [charities, setCharities] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.charities.list()
      .then((data) => setCharities(data || []))
      .catch((err) => {
        console.error("Charities error:", err);
        setCharities([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = charities.filter(c =>
    c?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      <div style={{ padding: '10rem 4rem 7rem', maxWidth: 1100, margin: '0 auto' }}>
        
        <div className="page-header">
          <h1>Our Charities</h1>
          <p>Every subscription directly funds one of these causes.</p>
        </div>

        <input
          className="form-input"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search charities…"
          style={{ maxWidth: 360, marginBottom: '2.5rem' }}
        />

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}>

            {filtered.map(c => (
              <div key={c.id} className="card card-hover">

                <h3 style={{ color: 'white' }}>{c.name || 'No Name'}</h3>

                <p style={{ color: 'gray' }}>
                  {c.description || 'No description available'}
                </p>

                <Link to="/register" className="btn btn-primary">
                  Choose
                </Link>

              </div>
            ))}

            {filtered.length === 0 && (
              <div>No charities found</div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}