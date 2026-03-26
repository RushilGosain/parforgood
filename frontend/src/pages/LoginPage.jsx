import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',background:'var(--ink)'}}>
      <div style={{width:'100%',maxWidth:'400px'}}>
        <Link to="/" style={{display:'block',marginBottom:'2rem'}}>
          <span style={{fontFamily:'Bebas Neue',fontSize:'1.8rem',color:'var(--lime)',letterSpacing:'.08em'}}>Par<span style={{color:'var(--paper)'}}>ForGood</span></span>
        </Link>
        <div className="card" style={{borderRadius:'24px',padding:'2.5rem'}}>
          <h2 style={{fontFamily:'DM Serif Display',fontSize:'1.8rem',marginBottom:'.4rem'}}>Sign in</h2>
          <p style={{color:'var(--muted)',fontSize:'.85rem',marginBottom:'2rem'}}>Welcome back — let's see your scores.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button className="btn-primary" type="submit" disabled={loading} style={{width:'100%',justifyContent:'center',marginTop:'.5rem'}}>
              {loading ? <span className="spinner" /> : 'Sign In →'}
            </button>
          </form>
          <p style={{marginTop:'1.5rem',textAlign:'center',fontSize:'.82rem',color:'var(--muted)'}}>
            No account? <Link to="/register" style={{color:'var(--lime)'}}>Subscribe now</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
