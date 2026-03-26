export { RegisterPage as default } from './LoginPage';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 2-step form
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleNext(e) {
    e.preventDefault();
    if (!form.full_name.trim()) return toast.error('Please enter your full name');
    if (!form.email.trim())     return toast.error('Please enter your email');
    setStep(2);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password.length < 8)
      return toast.error('Password must be at least 8 characters');
    if (form.password !== form.confirm_password)
      return toast.error('Passwords do not match');

    setLoading(true);
    try {
      await signUp(form.email, form.password, form.full_name);
      toast.success('Account created! Redirecting to pricing…');
      setTimeout(() => navigate('/pricing'), 1200);
    } catch (err) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(74,103,65,.2) 0%, transparent 60%)',
    }}>
      <div style={{ width: '100%', maxWidth: 460 }}>

        {/* Logo */}
        <Link to="/" style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.5rem',
          letterSpacing: '.08em',
          color: 'var(--lime)',
          display: 'block',
          marginBottom: '2.5rem',
        }}>
          Par<span style={{ color: 'var(--paper)' }}>ForGood</span>
        </Link>

        {/* Card */}
        <div className="card" style={{ padding: '2.5rem' }}>

          {/* Header */}
          <h1 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '2rem',
            color: 'var(--paper)',
            marginBottom: '.4rem',
          }}>
            Create your account
          </h1>
          <p style={{ fontSize: '.88rem', color: 'var(--muted)', marginBottom: '2rem' }}>
            Join Par For Good — play, give, and win every month.
          </p>

          {/* Step indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '.6rem',
            marginBottom: '2rem',
          }}>
            {[1, 2].map(n => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                <div style={{
                  width: 28, height: 28,
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '.75rem', fontWeight: 700,
                  background: step >= n ? 'var(--lime)' : 'rgba(255,255,255,.07)',
                  color: step >= n ? 'var(--ink)' : 'var(--muted)',
                  transition: 'all .3s',
                }}>
                  {step > n ? '✓' : n}
                </div>
                <span style={{ fontSize: '.75rem', color: step >= n ? 'var(--paper)' : 'var(--muted)', letterSpacing: '.06em' }}>
                  {n === 1 ? 'Your Details' : 'Set Password'}
                </span>
                {n < 2 && <div style={{ width: 32, height: 1, background: step > n ? 'var(--lime)' : 'rgba(255,255,255,.1)' }} />}
              </div>
            ))}
          </div>

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={handleNext}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Alex Johnson"
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="alex@example.com"
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '.5rem' }}
              >
                Continue →
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  className="form-input"
                  type="password"
                  name="confirm_password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  placeholder="Repeat your password"
                  required
                />
              </div>

              {/* Password strength bar */}
              {form.password.length > 0 && (
                <div style={{ marginBottom: '1.2rem' }}>
                  <div style={{
                    height: 4,
                    background: 'rgba(255,255,255,.07)',
                    borderRadius: 100,
                    overflow: 'hidden',
                    marginBottom: '.4rem',
                  }}>
                    <div style={{
                      height: '100%',
                      borderRadius: 100,
                      transition: 'width .3s, background .3s',
                      width: form.password.length < 8 ? '30%' : form.password.length < 12 ? '65%' : '100%',
                      background: form.password.length < 8 ? 'var(--coral)' : form.password.length < 12 ? 'var(--gold)' : 'var(--lime)',
                    }} />
                  </div>
                  <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>
                    {form.password.length < 8 ? 'Too short' : form.password.length < 12 ? 'Good' : 'Strong ✓'}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStep(1)}
                  style={{ flex: 1 }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  disabled={loading}
                >
                  {loading ? 'Creating account…' : 'Create Account →'}
                </button>
              </div>

              <p style={{
                fontSize: '.75rem',
                color: 'var(--muted)',
                textAlign: 'center',
                marginTop: '1.2rem',
                lineHeight: 1.6,
              }}>
                By signing up you agree to our{' '}
                <Link to="/terms" style={{ color: 'var(--lime)' }}>Terms</Link>{' '}
                and{' '}
                <Link to="/privacy" style={{ color: 'var(--lime)' }}>Privacy Policy</Link>.
                You'll choose your plan and charity on the next screen.
              </p>
            </form>
          )}
        </div>

        {/* Footer link */}
        <p style={{
          textAlign: 'center',
          fontSize: '.85rem',
          color: 'var(--muted)',
          marginTop: '1.5rem',
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--lime)', fontWeight: 500 }}>
            Sign in →
          </Link>
        </p>

      </div>
    </div>
  );
}