import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import supabase from '../lib/supabase.js';

const router = Router();

router.get('/', async (req, res) => {
  const { featured, search } = req.query;
  let query = supabase.from('charities').select('id,name,slug,description,logo_url,cover_url,website_url,is_featured,total_raised,subscriber_count').eq('is_active', true).order('is_featured', { ascending: false });
  if (featured === 'true') query = query.eq('is_featured', true);
  if (search) query = query.ilike('name', `%${search}%`);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.get('/:slug', async (req, res) => {
  const { data, error } = await supabase.from('charities').select('*, charity_events(*)').eq('slug', req.params.slug).eq('is_active', true).single();
  if (error) return res.status(404).json({ error: 'Not found' });
  res.json(data);
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('charities').insert(req.body).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('charities').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await supabase.from('charities').update({ is_active: false }).eq('id', req.params.id);
  res.json({ success: true });
});

router.post('/:id/events', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('charity_events').insert({ charity_id: req.params.id, ...req.body }).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

export default router;
