import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import supabase from '../lib/supabase.js';
import { executeDraw, calculatePrizePools } from '../services/drawEngine.js';

const router = Router();

// GET /api/draws — list published draws (public)
router.get('/', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('draws')
    .select('id, month, status, drawn_numbers, total_pool, jackpot_pool, four_match_pool, three_match_pool, jackpot_rollover, published_at, active_subs')
    .eq('status', 'published')
    .order('month', { ascending: false })
    .limit(12);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// GET /api/draws/upcoming — next scheduled draw info
router.get('/upcoming', requireAuth, async (req, res) => {
  const { data } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'scheduled')
    .order('month', { ascending: true })
    .limit(1)
    .single();

  res.json(data || null);
});

// GET /api/draws/:id/my-entry — check if current user won
router.get('/:id/my-entry', requireAuth, async (req, res) => {
  const { data } = await supabase
    .from('draw_entries')
    .select('*, winners(prize_amount, payment_status)')
    .eq('draw_id', req.params.id)
    .eq('user_id', req.user.id)
    .single();

  res.json(data || null);
});

// ── ADMIN ONLY ────────────────────────────────────────

// GET /api/draws/admin/all — all draws with full info
router.get('/admin/all', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('draws')
    .select('*')
    .order('month', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/draws — create a draw for a month
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { month, draw_type = 'random', notes } = req.body;
  if (!month) return res.status(400).json({ error: 'month is required (YYYY-MM-DD)' });

  // Check for previous rollover
  const { data: lastDraw } = await supabase
    .from('draws')
    .select('jackpot_rollover')
    .order('month', { ascending: false })
    .limit(1)
    .single();

  const rollover = lastDraw?.jackpot_rollover || 0;
  const pools = await calculatePrizePools(month, rollover);

  const { data, error } = await supabase
    .from('draws')
    .insert({
      month, draw_type, notes,
      status:           'scheduled',
      total_pool:       pools.total,
      jackpot_pool:     pools.jackpot + rollover,
      four_match_pool:  pools.four,
      three_match_pool: pools.three,
      jackpot_rollover: rollover,
      created_by:       req.user.id,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// POST /api/draws/:id/simulate — dry run without saving entries
router.post('/:id/simulate', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { draw_type = 'random' } = req.body;
    const result = await executeDraw(req.params.id, draw_type, true /* simulate */);

    // Save simulation data to draw record
    await supabase.from('draws').update({
      simulation_data: result,
      status: 'simulation',
      draw_type,
    }).eq('id', req.params.id);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/draws/:id/publish — run and publish draw
router.post('/:id/publish', requireAuth, requireAdmin, async (req, res) => {
  const { draw_type = 'random' } = req.body;

  // Check draw exists and is not already published
  const { data: draw } = await supabase
    .from('draws')
    .select('status')
    .eq('id', req.params.id)
    .single();

  if (!draw) return res.status(404).json({ error: 'Draw not found' });
  if (draw.status === 'published') return res.status(409).json({ error: 'Draw already published' });

  try {
    const result = await executeDraw(req.params.id, draw_type, false);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/draws/:id — update draw settings (pre-publish)
router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const allowed = ['draw_type', 'notes'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k))
  );

  const { data, error } = await supabase
    .from('draws')
    .update(updates)
    .eq('id', req.params.id)
    .neq('status', 'published')  // can't edit after publish
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
