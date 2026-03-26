import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth, requireSubscription } from '../middleware/auth.js';
import supabase from '../lib/supabase.js';

const router = Router();

// GET /api/scores — get my latest 5 scores
router.get('/', requireAuth, requireSubscription, async (req, res) => {
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', req.user.id)
    .order('played_on', { ascending: false })
    .limit(5);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/scores — add a new score
router.post('/',
  requireAuth,
  requireSubscription,
  [
    body('score_value').isInt({ min: 1, max: 45 }).withMessage('Score must be 1–45'),
    body('played_on').isDate().withMessage('Valid date required (YYYY-MM-DD)'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { score_value, played_on } = req.body;

    // Check for duplicate date
    const { data: existing } = await supabase
      .from('scores')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('played_on', played_on)
      .single();

    if (existing) return res.status(409).json({ error: 'A score for this date already exists' });

    const { data, error } = await supabase
      .from('scores')
      .insert({ user_id: req.user.id, score_value, played_on })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    // Trigger function on DB handles rolling 5-limit
    res.status(201).json(data);
  }
);

// PATCH /api/scores/:id — edit a score
router.patch('/:id',
  requireAuth,
  requireSubscription,
  [
    body('score_value').optional().isInt({ min: 1, max: 45 }),
    body('played_on').optional().isDate(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { data: existing } = await supabase
      .from('scores')
      .select('user_id')
      .eq('id', req.params.id)
      .single();

    if (!existing) return res.status(404).json({ error: 'Score not found' });
    if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const { data, error } = await supabase
      .from('scores')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  }
);

// DELETE /api/scores/:id
router.delete('/:id', requireAuth, requireSubscription, async (req, res) => {
  const { data: existing } = await supabase
    .from('scores')
    .select('user_id')
    .eq('id', req.params.id)
    .single();

  if (!existing || existing.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  await supabase.from('scores').delete().eq('id', req.params.id);
  res.json({ success: true });
});

export default router;
