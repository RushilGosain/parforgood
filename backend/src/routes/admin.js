import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import supabase from '../lib/supabase.js';

const router = Router();
router.use(requireAuth, requireAdmin);

// GET /api/admin/summary — platform overview stats
router.get('/summary', async (req, res) => {
  const { data, error } = await supabase
    .from('admin_summary')
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET /api/admin/users — all users with subscription info
router.get('/users', async (req, res) => {
  const { page = 1, limit = 50, search, status } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let query = supabase
    .from('profiles')
    .select(`
      id, email, full_name, role, created_at,
      subscriptions(status, plan, amount_pence, current_period_end, charity_id, charity_pct)
    `, { count: 'exact' })
    .range(offset, offset + parseInt(limit) - 1)
    .order('created_at', { ascending: false });

  if (search) query = query.ilike('email', `%${search}%`);

  const { data, error, count } = await query;
  if (error) return res.status(500).json({ error: error.message });

  res.json({ users: data, total: count, page: parseInt(page), limit: parseInt(limit) });
});

// GET /api/admin/users/:id — single user detail
router.get('/users/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      subscriptions(*),
      scores(score_value, played_on, created_at),
      winners(prize_amount, win_tier, payment_status, created_at)
    `)
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// PATCH /api/admin/users/:id — edit user (incl. scores)
router.patch('/users/:id', async (req, res) => {
  const allowed = ['full_name', 'role'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k))
  );
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/admin/users/:id/scores — admin adds score for user
router.post('/users/:id/scores', async (req, res) => {
  const { score_value, played_on } = req.body;
  if (!score_value || !played_on) return res.status(400).json({ error: 'score_value and played_on required' });
  if (score_value < 1 || score_value > 45) return res.status(400).json({ error: 'Score 1-45 only' });

  const { data, error } = await supabase
    .from('scores')
    .insert({ user_id: req.params.id, score_value, played_on })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// GET /api/admin/charity-report — charity donation analytics
router.get('/charity-report', async (req, res) => {
  const { data, error } = await supabase
    .from('charity_donations')
    .select('charity_id, charities(name, logo_url), amount, period_month')
    .order('period_month', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });

  // Group by charity
  const grouped = {};
  for (const row of data || []) {
    const id = row.charity_id;
    if (!grouped[id]) grouped[id] = { charity: row.charities, total: 0, months: {} };
    grouped[id].total += parseFloat(row.amount);
    grouped[id].months[row.period_month] = (grouped[id].months[row.period_month] || 0) + parseFloat(row.amount);
  }

  res.json(Object.values(grouped));
});

// GET /api/admin/revenue — subscription revenue breakdown
router.get('/revenue', async (req, res) => {
  const { data: subs, error } = await supabase
    .from('subscriptions')
    .select('plan, status, amount_pence, created_at, charity_pct, charity_contribution, prize_pool_contribution');

  if (error) return res.status(500).json({ error: error.message });

  const active    = subs.filter(s => s.status === 'active');
  const monthly   = active.filter(s => s.plan === 'monthly');
  const yearly    = active.filter(s => s.plan === 'yearly');
  const totalMRR  = monthly.reduce((s, x) => s + x.amount_pence/100, 0)
                  + yearly.reduce((s, x) => s + x.amount_pence/1200, 0);

  res.json({
    total_active:    active.length,
    monthly_count:   monthly.length,
    yearly_count:    yearly.length,
    mrr:             parseFloat(totalMRR.toFixed(2)),
    total_charity:   parseFloat(active.reduce((s,x) => s + parseFloat(x.charity_contribution||0), 0).toFixed(2)),
    total_prize_pool: parseFloat(active.reduce((s,x) => s + parseFloat(x.prize_pool_contribution||0), 0).toFixed(2)),
  });
});

export default router;
