import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: '📊', end: true },
  { to: '/dashboard/scores', label: 'My Scores', icon: '⛳' },
  { to: '/dashboard/draws', label: 'Draw History', icon: '🎰' },
  { to: '/dashboard/charity', label: 'My Charity', icon: '💚' },
  { to: '/dashboard/winnings', label: 'Winnings', icon: '🏆' },
  { to: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
];

export default function DashboardLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 260, background: 'rgba(255,255,255,.02)', borderRight: '1px solid var(--border)', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0, overflowY: 'auto' }}>
        <NavLink to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', letterSpacing: '.08em', color: 'var(--lime)', marginBottom: '2.5rem', display: 'block' }}>
          Par<span style={{ color: 'var(--paper)' }}>ForGood</span>
        </NavLink>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '.8rem' }}>Member Panel</div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '.25rem' }}>
            {navItems.map(({ to, label, icon, end }) => (
              <NavLink key={to} to={to} end={end} style={({ isActive }) => ({ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.7rem .9rem', borderRadius: 10, fontSize: '.85rem', color: isActive ? 'var(--lime)' : 'var(--muted)', background: isActive ? 'rgba(184,224,74,.1)' : 'transparent', transition: 'all .2s' })}>
                <span>{icon}</span>{label}
              </NavLink>
            ))}
          </nav>
          {profile?.role === 'admin' && (
            <NavLink to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.7rem .9rem', borderRadius: 10, fontSize: '.85rem', color: 'var(--gold)', marginTop: '1rem' }}>
              <span>🛡️</span>Admin Panel
            </NavLink>
          )}
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <div style={{ fontSize: '.82rem', color: 'var(--paper)', fontWeight: 500 }}>{profile?.full_name}</div>
          <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.2rem', marginBottom: '1rem' }}>{profile?.email}</div>
          <button onClick={async () => { await signOut(); navigate('/'); }} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>Sign Out</button>
        </div>
      </aside>
      <main style={{ marginLeft: 260, flex: 1, padding: '3rem 2.5rem', minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  );
}
