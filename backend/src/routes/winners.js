import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import supabase from '../lib/supabase.js';
import { sendEmail } from '../services/email.js';

const router = Router();

// GET /api/winners/my — my winning history
router.get('/my', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('winners')
    .select('*, draws(month, drawn_numbers)')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/winners/:id/proof — upload proof of win
router.post('/:id/proof', requireAuth, async (req, res) => {
  const { proof_url } = req.body;
  if (!proof_url) return res.status(400).json({ error: 'proof_url required' });

  const { data: winner } = await supabase
    .from('winners')
    .select('user_id, payment_status')
    .eq('id', req.params.id)
    .single();

  if (!winner) return res.status(404).json({ error: 'Win not found' });
  if (winner.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  if (winner.payment_status === 'paid') return res.status(409).json({ error: 'Already paid' });

  const { data, error } = await supabase
    .from('winners')
    .update({
      proof_url,
      proof_submitted_at: new Date().toISOString(),
      payment_status: 'pending',
    })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ── ADMIN ─────────────────────────────────────────────

// GET /api/winners/admin/all
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.query;
  let query = supabase
    .from('winners')
    .select('*, profiles(full_name, email), draws(month, drawn_numbers)')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('payment_status', status);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PATCH /api/winners/:id/verify — approve or reject
router.patch('/:id/verify', requireAuth, requireAdmin, async (req, res) => {
  const { decision, admin_note } = req.body; // decision: 'approved' | 'rejected'
  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ error: 'decision must be approved or rejected' });
  }

  const { data, error } = await supabase
    .from('winners')
    .update({
      payment_status: decision,
      admin_note,
      verified_by:   req.user.id,
      verified_at:   new Date().toISOString(),
    })
    .eq('id', req.params.id)
    .select('*, profiles(email, full_name), prize_amount')
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Notify winner
  if (data?.profiles?.email) {
    const msg = decision === 'approved'
      ? { subject: '✅ Your prize has been approved!', html: `<p>Great news, ${data.profiles.full_name}! Your prize of £${data.prize_amount} has been verified and will be paid shortly.</p>` }
      : { subject: '❌ Proof submission rejected', html: `<p>Hi ${data.profiles.full_name}, unfortunately your proof submission was not accepted. ${admin_note ? `Reason: ${admin_note}` : ''} Please contact support.</p>` };
    await sendEmail({ to: data.profiles.email, ...msg });
  }

  res.json(data);
});

// PATCH /api/winners/:id/pay — mark as paid
router.patch('/:id/pay', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('winners')
    .update({ payment_status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .eq('payment_status', 'approved')
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
