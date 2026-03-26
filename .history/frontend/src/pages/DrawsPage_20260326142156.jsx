import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/api';
import { format } from 'date-fns';

function DrawBall({ n }) {
  return (
    <div style={{
      width: 44, height: 44, borderRadius: '50%',
      background: 'rgba(184,224,74,.15)',
      border: '2px solid var(--lime)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)', fontSize: '.9rem',
      color: 'var(--lime)', fontWeight: 700
    }}>
      {n}
    </div>
  );
}

export default function DrawsPage() {
  const [draws, setDraws] = useState([]);
  const [upcoming, setUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.draws.list(), api.draws.upcoming()])
      .then(([d, u]) => {
        setDraws(d || []);
        setUpcoming(u || null);
      })
      .catch((err) => {
        console.error("Draws error:", err);
        setDraws([]);
        setUpcoming(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const safeFormat = (date, fmt) => {
    try {
      return date ? format(new Date(date), fmt) : 'N/A';
    } catch {
      return 'N/A';
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ padding: '10rem 4rem 7rem', maxWidth: 900, margin: '0 auto' }}>
        
        <div className="page-header">
          <h1>Monthly Draws</h1>
          <p>Match your 5 Stableford scores to the drawn numbers to win.</p>
        </div>

        {upcoming && (
          <div className="card" style={{
            marginBottom: '3rem',
            padding: '2.5rem',
            borderColor: 'rgba(184,224,74,.3)',
            background: 'rgba(184,224,74,.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              
              <div>
                <div className="badge badge-lime" style={{ marginBottom: '.8rem' }}>
                  <span className="live-dot" /> Draw Open
                </div>

                <h2 style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.8rem',
                  color: 'var(--paper)'
                }}>
                  {safeFormat(upcoming.month, 'MMMM yyyy')} Draw
                </h2>

                <p style={{ color: 'var(--muted)', marginTop: '.4rem', fontSize: '.9rem' }}>
                  Total pool: <strong style={{ color: 'var(--paper)' }}>
                    £{Number(upcoming.total_pool || 0).toLocaleString()}
                  </strong>

                  {upcoming.jackpot_rollover > 0 && (
                    <> · Jackpot includes £{Number(upcoming.jackpot_rollover).toLocaleString()} rollover</>
                  )}
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '.72rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                  Jackpot Pool
                </div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '2.5rem',
                  color: 'var(--lime)'
                }}>
                  £{Number(upcoming.jackpot_pool || 0).toLocaleString()}
                </div>
              </div>

            </div>
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {draws.length === 0 && (
              <div className="empty-state">
                <div className="icon">🎰</div>
                <h3>No draws yet</h3>
                <p>The first draw results will appear here once published.</p>
              </div>
            )}

            {draws?.map(draw => (
              <div key={draw.id} className="card">
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1.5rem'
                }}>
                  
                  <div>
                    <h3 style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.3rem',
                      color: 'var(--paper)'
                    }}>
                      {safeFormat(draw.month, 'MMMM yyyy')}
                    </h3>

                    <div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.3rem' }}>
                      Published {safeFormat(draw.published_at, 'dd MMM yyyy')} · {draw.active_subs || 0} subscribers
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '.72rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
                      Total Pool
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.2rem',
                      color: 'var(--lime)'
                    }}>
                      £{Number(draw.total_pool || 0).toLocaleString()}
                    </div>
                  </div>

                </div>

                <div style={{ display: 'flex', gap: '.6rem', marginBottom: '1.5rem' }}>
                  {(draw.drawn_numbers || []).map(n => (
                    <DrawBall key={n} n={n} />
                  ))}
                </div>

              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}