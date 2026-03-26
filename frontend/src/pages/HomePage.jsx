import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      {/* HERO */}
      <section style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', padding: '8rem 4rem 5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 70% at 80% 50%, rgba(74,103,65,.2) 0%, transparent 65%), radial-gradient(ellipse 40% 50% at 10% 80%, rgba(201,168,76,.1) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2, animation: 'fadeUp .7s ease' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', background: 'rgba(184,224,74,.1)', border: '1px solid rgba(184,224,74,.25)', padding: '.4rem 1rem', borderRadius: 100, marginBottom: '2rem', fontSize: '.72rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--lime)' }}>
            <span className="live-dot" /> Monthly Draw Now Open
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(4.5rem,9vw,8rem)', lineHeight: .95, letterSpacing: '.02em', color: 'var(--paper)' }}>
            Play Golf.<br />
            <span style={{ color: 'transparent', WebkitTextStroke: '1.5px var(--lime)' }}>Change</span><br />
            Lives.
          </h1>
          <p style={{ marginTop: '1.8rem', fontSize: '1.05rem', color: 'var(--muted)', maxWidth: 420, lineHeight: 1.75 }}>
            Enter your Stableford scores, compete in monthly prize draws, and automatically fund causes that matter — all from one subscription.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.8rem', alignItems: 'center' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Start Playing →</Link>
            <Link to="/draws" style={{ color: 'var(--muted)', fontSize: '.88rem', letterSpacing: '.08em', textTransform: 'uppercase' }}>See Draws ↓</Link>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', paddingLeft: '3rem', position: 'relative', zIndex: 2 }}>
          {[
            { label: "This Month's Jackpot", value: '£4,820', desc: 'Rolls over if no 5-match winner', delay: '.3s' },
            { label: 'Total Raised for Charity', value: '£128,340', desc: 'Across 14 charities this year', delay: '.5s' },
            { label: 'Active Subscribers', value: '3,214', desc: 'All in the draw this month', delay: '.7s' },
          ].map(({ label, value, desc, delay }) => (
            <div key={label} className="card" style={{ opacity: 0, animation: `fadeUp .6s ease ${delay} forwards` }}>
              <div style={{ fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)' }}>{label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', color: 'var(--paper)', marginTop: '.2rem' }}>{value}</div>
              <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.3rem' }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ padding: '7rem 4rem', borderTop: '1px solid var(--border)' }}>
        <span className="section-label">How It Works</span>
        <h2 className="section-title">Three steps to <em>play, give & win</em></h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '2rem', marginTop: '3.5rem' }}>
          {[
            { n: '01', icon: '⛳', title: 'Subscribe & Set Up', body: 'Choose monthly or yearly. Pick your charity, set your contribution (10%+ minimum), and enter your last 5 Stableford scores to go live.', c: 'rgba(184,224,74,.15)' },
            { n: '02', icon: '🎰', title: 'Enter Every Draw', body: 'Your 5 latest scores become your draw entries automatically. Match 3, 4, or all 5 numbers to win from the monthly prize pool.', c: 'rgba(224,92,58,.15)' },
            { n: '03', icon: '💚', title: 'Give Back Automatically', body: 'A portion of every subscription goes straight to your chosen charity. No extra steps — your subscription creates real-world impact every month.', c: 'rgba(201,168,76,.15)' },
          ].map(({ n, icon, title, body, c }) => (
            <div key={n} className="card card-hover" style={{ position: 'relative', overflow: 'hidden', padding: '2.5rem' }}>
              <div style={{ position: 'absolute', top: '.5rem', right: '1rem', fontFamily: 'var(--font-display)', fontSize: '5rem', lineHeight: 1, color: 'rgba(255,255,255,.04)' }}>{n}</div>
              <div style={{ width: 48, height: 48, background: c, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '1.5rem' }}>{icon}</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: 'var(--paper)', marginBottom: '.8rem' }}>{title}</h3>
              <p style={{ fontSize: '.88rem', color: 'var(--muted)', lineHeight: 1.75 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRIZE POOL */}
      <section style={{ padding: '7rem 4rem', background: 'rgba(255,255,255,.02)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'center' }}>
          <div>
            <span className="section-label">Prize Structure</span>
            <h2 className="section-title">Big prizes.<br /><em>Guaranteed</em> every month.</h2>
            <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                { label: '5-Match Jackpot', pct: 40, w: '40%', color: 'linear-gradient(90deg,var(--lime),#8bc34a)' },
                { label: '4-Match Prize', pct: 35, w: '35%', color: 'linear-gradient(90deg,var(--gold),#e0a030)' },
                { label: '3-Match Prize', pct: 25, w: '25%', color: 'linear-gradient(90deg,var(--coral),#e07a3a)' },
              ].map(({ label, pct, w, color }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ width: 130, fontSize: '.8rem', color: 'var(--muted)', textAlign: 'right', flexShrink: 0 }}>{label}</div>
                  <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,.07)', borderRadius: 100, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: w, background: color, borderRadius: 100 }} />
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '.8rem', color: 'var(--paper)', flexShrink: 0 }}>{pct}%</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--paper)', lineHeight: 1.2 }}>The jackpot never disappears — it rolls over.</h3>
            <p style={{ marginTop: '1rem', fontSize: '.9rem', color: 'var(--muted)', lineHeight: 1.8 }}>If no subscriber matches all 5 numbers, the 40% jackpot carries forward to the next draw, growing until someone wins it.</p>
            <p style={{ marginTop: '.8rem', fontSize: '.9rem', color: 'var(--muted)', lineHeight: 1.8 }}>Prize pools auto-calculate from active subscriber count. Multiple winners share a tier equally.</p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', background: 'rgba(184,224,74,.1)', border: '1px solid rgba(184,224,74,.25)', padding: '.6rem 1rem', borderRadius: 8, marginTop: '1.5rem', fontSize: '.78rem', color: 'var(--lime)' }}>
              🔄 Jackpot currently at £4,820 — rolls over if unclaimed
            </div>
          </div>
        </div>
      </section>

      {/* CHARITY SECTION */}
      <section style={{ padding: '7rem 4rem' }}>
        <span className="section-label">Charity Directory</span>
        <h2 className="section-title">The causes <em>behind</em> your subscription</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1.5rem', marginTop: '3.5rem' }}>
          {[
            { icon: '🎗️', name: 'Macmillan Cancer Support', desc: 'Supporting people living with cancer through every stage — from diagnosis, through treatment and beyond.' },
            { icon: '❤️', name: 'British Heart Foundation', desc: 'Funding life-saving research into heart and circulatory diseases — the UK\'s leading killer.' },
            { icon: '🧠', name: 'MIND Mental Health', desc: 'Providing advice and support to empower anyone experiencing a mental health problem.' },
          ].map(({ icon, name, desc }) => (
            <div key={name} className="card card-hover" style={{ position: 'relative' }}>
              <div className="badge badge-gold" style={{ position: 'absolute', top: '1.2rem', right: '1.2rem' }}>from 10%</div>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{icon}</div>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: 'var(--paper)', marginBottom: '.5rem' }}>{name}</h4>
              <p style={{ fontSize: '.82rem', color: 'var(--muted)', lineHeight: 1.65 }}>{desc}</p>
              <Link to="/charities" style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem', marginTop: '1.2rem', fontSize: '.78rem', color: 'var(--lime)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Learn more →</Link>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link to="/charities" className="btn btn-secondary">Browse All Charities</Link>
        </div>
      </section>

      {/* IMPACT NUMBERS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        {[['3,214', 'Active Members'], ['£128K', 'Donated to Charity'], ['47', 'Winners This Year'], ['14', 'Charities Supported']].map(([num, label]) => (
          <div key={label} style={{ padding: '3rem', textAlign: 'center', borderRight: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '3.2rem', color: 'var(--paper)' }}>{num.includes('£') ? <><span style={{ color: 'var(--lime)' }}>£</span>{num.slice(1)}</> : <span style={{ color: 'var(--lime)' }}>{num}</span>}</div>
            <div style={{ fontSize: '.78rem', color: 'var(--muted)', letterSpacing: '.12em', textTransform: 'uppercase', marginTop: '.3rem' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* PRICING CTA */}
      <section style={{ padding: '7rem 4rem', textAlign: 'center' }}>
        <span className="section-label">Get Started</span>
        <h2 className="section-title" style={{ maxWidth: 500, margin: '0 auto 1rem' }}>Ready to <em>play, give & win?</em></h2>
        <p style={{ color: 'var(--muted)', marginBottom: '2.5rem', maxWidth: 400, margin: '0 auto 2.5rem' }}>Join 3,200+ subscribers already competing in monthly draws and supporting life-changing charities.</p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary btn-lg">Subscribe Now →</Link>
          <Link to="/pricing" className="btn btn-secondary btn-lg">See Plans</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--lime)', letterSpacing: '.08em' }}>Par<span style={{ color: 'var(--paper)' }}>ForGood</span></div>
          <p style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: '.4rem' }}>© 2026 ParForGood. Built by Digital Heroes.</p>
        </div>
        <div style={{ display: 'flex', gap: '2rem', fontSize: '.82rem', color: 'var(--muted)' }}>
          <Link to="/charities">Charities</Link>
          <Link to="/draws">Draws</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/login">Login</Link>
        </div>
      </footer>
    </div>
  );
}
