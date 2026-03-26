// ── AUTH ROUTES ──────────────────────────────────────────
import { Router } from 'express';
import supabase from '../lib/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const authRouter = Router();

// POST /api/auth/register — sign up
authRouter.post('/register', async (req, res) => {
  const { email, password, full_name } = req.body;
  if (!email || !password || !full_name) {
    return res.status(400).json({ error: 'email, password, and full_name required' });
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name },
  });

  if (error) return res.status(400).json({ error: error.message });

  // Create profile row
  await supabase.from('profiles').insert({
    id: data.user.id, email, full_name, role: 'subscriber',
  });

  res.status(201).json({ user: data.user });
});

// GET /api/auth/me — current user profile
authRouter.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user, profile: req.profile });
});

// PATCH /api/auth/profile — update profile
authRouter.patch('/profile', requireAuth, async (req, res) => {
  const allowed = ['full_name', 'phone', 'country'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([k]) => allowed.includes(k))
  );
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', req.user.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export { authRouter as default };
