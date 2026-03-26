import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createCheckoutSession, createPortalSession, PLANS } from '../services/stripe.js';
import supabase from '../lib/supabase.js';

const router = Router();

// GET /api/subscriptions/my — get my subscription
router.get('/my', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*, charities(name, logo_url, slug)')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') return res.status(500).json({ error: error.message });
  res.json(data || null);
});

// POST /api/subscriptions/checkout — create Stripe checkout
router.post('/checkout', requireAuth, async (req, res) => {
  const { plan, charityId, charityPct = 10 } = req.body;

  if (!PLANS[plan]) return res.status(400).json({ error: 'Invalid plan. Use monthly or yearly' });
  if (charityPct < 10 || charityPct > 100) {
    return res.status(400).json({ error: 'Charity percentage must be 10–100' });
  }

  try {
    const session = await createCheckoutSession({
      userId:     req.user.id,
      email:      req.user.email,
      name:       req.profile?.full_name || req.user.email,
      plan,
      charityId,
      charityPct,
      successUrl: `${process.env.FRONTEND_URL}/dashboard?subscribed=true`,
      cancelUrl:  `${process.env.FRONTEND_URL}/pricing`,
    });
    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subscriptions/portal — Stripe billing portal
router.post('/portal', requireAuth, async (req, res) => {
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', req.user.id)
    .single();

  if (!sub?.stripe_customer_id) return res.status(404).json({ error: 'No subscription found' });

  try {
    const portal = await createPortalSession(
      sub.stripe_customer_id,
      `${process.env.FRONTEND_URL}/dashboard`
    );
    res.json({ url: portal.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/subscriptions/charity — update charity selection
router.patch('/charity', requireAuth, async (req, res) => {
  const { charityId, charityPct } = req.body;
  if (charityPct < 10) return res.status(400).json({ error: 'Minimum 10% charity contribution' });

  const { data, error } = await supabase
    .from('subscriptions')
    .update({ charity_id: charityId, charity_pct: charityPct, updated_at: new Date().toISOString() })
    .eq('user_id', req.user.id)
    .eq('status', 'active')
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
