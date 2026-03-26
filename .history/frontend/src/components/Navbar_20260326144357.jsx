import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleSignOut() { await signOut(); navigate('/'); }

  return (
    <nav style={{position:'fixed',top:0,left:0,right:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1.2rem 3rem',backdropFilter:'blur(20px)',background:'rgba(10,10,10,.8)',borderBottom:'1px solid rgba(255,255,255,.06)'}}>
      <Link to="/" style={{fontFamily:'var(--font-display)',fontSize:'1.5rem',letterSpacing:'.08em',color:'var(--lime)'}}>
        Par<span style={{color:'var(--paper)'}}>ForGood</span>
      </Link>
      <ul style={{display:'flex',gap:'2rem',listStyle:'none'}}>
        <li><Link to="/draws" style={{fontSize:'.8rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>Draws</Link></li>
        <li><Link to="/charities" style={{fontSize:'.8rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>Charities</Link></li>
        <li><Link to="/pricing" style={{fontSize:'.8rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>Pricing</Link></li>
        <li><Link to="/frontend/src/pages/dashboard/DashboardLayout.jsx" style={{fontSize:'.8rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>Dashboard</Link></li>
        {profile?.role === 'admin' && <li><Link to="/admin" style={{fontSize:'.8rem',letterSpacing:'.12em',textTransform:'uppercase',color:'var(--gold)'}}>Admin</Link></li>}
      </ul>
      <div style={{display:'flex',alignItems:'center',gap:'1rem'}}>
        {user ? (
          <div style={{position:'relative'}}>
            <button onClick={() => setOpen(!open)} style={{width:38,height:38,borderRadius:'50%',background:'rgba(184,224,74,.2)',border:'1px solid var(--lime)',color:'var(--lime)',fontWeight:700,fontSize:'.9rem'}}>
              {profile?.full_name?.[0] || user.email[0].toUpperCase()}
            </button>
            {open && (
              <div style={{position:'absolute',right:0,top:'calc(100% + .5rem)',background:'#1a1a1a',border:'1px solid var(--border)',borderRadius:12,padding:'.5rem',minWidth:180,zIndex:200}}>
                <div style={{padding:'.5rem .75rem',fontSize:'.78rem',color:'var(--muted)',borderBottom:'1px solid var(--border)',marginBottom:'.3rem'}}>{profile?.full_name || user.email}</div>
                <Link to="/dashboard" onClick={() => setOpen(false)} style={{display:'block',padding:'.5rem .75rem',fontSize:'.85rem',borderRadius:8,transition:'background .2s'}}>Dashboard</Link>
                {profile?.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)} style={{display:'block',padding:'.5rem .75rem',fontSize:'.85rem',color:'var(--gold)',borderRadius:8}}>Admin Panel</Link>}
                <button onClick={handleSignOut} style={{display:'block',width:'100%',textAlign:'left',padding:'.5rem .75rem',fontSize:'.85rem',background:'none',border:'none',color:'var(--coral)',borderRadius:8}}>Sign Out</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Subscribe</Link>
          </>
        )}
      </div>
    </nav>
  );
}
