import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import toast from 'react-hot-toast';

const emptyForm = { name: '', slug: '', description: '', long_desc: '', website_url: '', logo_url: '', is_featured: false };

export default function AdminCharities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => api.charities.list().then(setCharities).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  function openCreate() { setEditing('new'); setForm(emptyForm); }
  function openEdit(c) { setEditing(c.id); setForm({ name: c.name, slug: c.slug, description: c.description || '', long_desc: c.long_desc || '', website_url: c.website_url || '', logo_url: c.logo_url || '', is_featured: c.is_featured }); }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name || !form.slug) return toast.error('Name and slug required');
    setSaving(true);
    try {
      if (editing === 'new') { await api.charities.create(form); toast.success('Charity created!'); }
      else { await api.charities.update(editing, form); toast.success('Charity updated!'); }
      setEditing(null); load();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Archive this charity?')) return;
    try { await api.charities.delete(id); toast.success('Charity archived'); load(); }
    catch (err) { toast.error(err.message); }
  }

  return (
    <div className="fade-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Charities</h1><p>Manage the charity directory shown to subscribers.</p></div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Charity</button>
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--paper)' }}>{editing === 'new' ? 'Add Charity' : 'Edit Charity'}</h2>
              <button onClick={() => setEditing(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Name *</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Slug * (url-friendly)</label><input className="form-input" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} placeholder="macmillan-cancer" required /></div>
              <div className="form-group"><label className="form-label">Short Description</label><input className="form-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Full Description</label><textarea className="form-input" rows={3} value={form.long_desc} onChange={e => setForm(f => ({ ...f, long_desc: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              <div className="form-group"><label className="form-label">Website URL</label><input className="form-input" type="url" value={form.website_url} onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Logo URL</label><input className="form-input" type="url" value={form.logo_url} onChange={e => setForm(f => ({ ...f, logo_url: e.target.value }))} /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '.7rem', marginBottom: '1.5rem', cursor: 'pointer', fontSize: '.85rem', color: 'var(--muted)' }}>
                <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} style={{ accentColor: 'var(--lime)', width: 16, height: 16 }} />
                Feature on homepage
              </label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Charity'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}><div className="spinner" /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: '1.5rem' }}>
          {charities.map(c => (
            <div key={c.id} className="card" style={{ position: 'relative' }}>
              {c.is_featured && <span className="badge badge-gold" style={{ position: 'absolute', top: '1rem', right: '1rem', fontSize: '.62rem' }}>Featured</span>}
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--paper)', marginBottom: '.5rem', paddingRight: '4rem' }}>{c.name}</h3>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '.72rem', color: 'var(--muted)', marginBottom: '.8rem' }}>/{c.slug}</div>
              <p style={{ fontSize: '.82rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.2rem' }}>{c.description}</p>
              <div style={{ fontSize: '.78rem', color: 'var(--gold)', marginBottom: '1rem' }}>£{Number(c.total_raised || 0).toLocaleString()} raised · {c.subscriber_count} subscribers</div>
              <div style={{ display: 'flex', gap: '.8rem' }}>
                <button className="btn btn-sm btn-secondary" onClick={() => openEdit(c)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>Archive</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
