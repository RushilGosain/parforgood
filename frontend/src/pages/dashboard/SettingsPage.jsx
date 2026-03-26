import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { profile } = useAuth();
  const [form, setForm] = useState({ full_name: profile?.full_name || '', phone: profile?.phone || '', country: profile?.country || 'GB' });
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try { await api.patch('/auth/profile', form); toast.success('Profile updated!'); }
    catch (err) { toast.error(err.message); } finally { setSaving(false); }
  }

  async function openPortal() {
    try { const { url } = await api.subscriptions.portal(); window.location.href = url; }
    catch (err) { toast.error(err.message); }
  }

  return (
    <div className="fade-up">
      <div className="page-header"><h1>Settings</h1><p>Manage your profile and subscription.</p></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1.5rem' }}>Profile Details</h3>
          <form onSubmit={handleSave}>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+44…" /></div>
            <div className="form-group"><label className="form-label">Country</label><select className="form-input form-select" value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))}><option value="GB">United Kingdom</option><option value="IE">Ireland</option><option value="AU">Australia</option><option value="US">United States</option></select></div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
          </form>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1rem' }}>Subscription</h3>
            <p style={{ fontSize: '.85rem', color: 'var(--muted)', marginBottom: '1.2rem' }}>Manage billing, upgrade plan, or cancel your subscription via our secure portal.</p>
            <button className="btn btn-secondary" onClick={openPortal}>Open Billing Portal →</button>
          </div>
          <div className="card" style={{ borderColor: 'rgba(224,92,58,.2)' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', color: 'var(--paper)', marginBottom: '1rem' }}>Account Email</h3>
            <div style={{ fontSize: '.9rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{profile?.email}</div>
            <p style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '.6rem' }}>Email changes are handled via your Supabase auth settings.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
