import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/admin/draws', label: 'Draw Engine', icon: '🎰' },
  { to: '/admin/charities', label: 'Charities', icon: '💚' },
  { to: '/admin/winners', label: 'Winners', icon: '🏆' },
  { to: '/admin/reports', label: 'Reports', icon: '📈' },
];

export default function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 260, background: '#0d0d0d', borderRight: '1px solid rgba(201,168,76,.15)', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0, overflowY: 'auto' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <NavLink to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', letterSpacing: '.08em', color: 'var(--gold)', display: 'block' }}>
            Par<span style={{ color: 'var(--paper)' }}>ForGood</span>
          </NavLink>
          <div style={{ fontSize: '.68rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--gold)', marginTop: '.4rem', opacity: .7 }}>Admin Panel</div>
        </div>
        <div style={{ flex: 1 }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '.25rem' }}>
            {navItems.map(({ to, label, icon, end }) => (
              <NavLink key={to} to={to} end={end}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: '.8rem',
                  padding: '.7rem .9rem', borderRadius: 10, fontSize: '.85rem',
                  color: isActive ? 'var(--gold)' : 'var(--muted)',
                  background: isActive ? 'rgba(201,168,76,.1)' : 'transparent',
                  transition: 'all .2s'
                })}>
                <span>{icon}</span>{label}
              </NavLink>
            ))}
          </nav>
          <div style={{ borderTop: '1px solid var(--border)', marginTop: '1.5rem', paddingTop: '1.5rem' }}>
            <NavLink to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '.8rem', padding: '.7rem .9rem', borderRadius: 10, fontSize: '.85rem', color: 'var(--muted)' }}>
              <span>↩</span> Member Dashboard
            </NavLink>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <div style={{ fontSize: '.75rem', color: 'var(--gold)', fontWeight: 500 }}>🛡️ Admin</div>
          <div style={{ fontSize: '.8rem', color: 'var(--paper)', marginTop: '.2rem' }}>{profile?.full_name}</div>
          <button onClick={async () => { await signOut(); navigate('/'); }} className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '.8rem' }}>Sign Out</button>
        </div>
      </aside>
      <main style={{ marginLeft: 260, flex: 1, padding: '3rem 2.5rem', minHeight: '100vh', background: 'var(--ink2)' }}>
        <Outlet />
      </main>
    </div>
  );
}
