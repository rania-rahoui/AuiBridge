import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('student'));

// The student's saved journey: profile, shortlist, destination, wish list, checklist, current step
router.get('/', async (req, res) => {
  const row = (await query('SELECT state FROM journeys WHERE student_id = $1', [req.user.id])).rows[0];
  if (row) return res.json(row.state);
  // A new student starts with an empty journey
  res.json({
    step: 1, name: req.user.name.split(' ')[0], major: '', year: 'Junior · Year 3', sem: 'Fall 2027', pRegion: 'Anywhere',
    gpa: '', budget: '', focus: ['Study: courses for my degree'], past: 'No',
    saved: {}, chosen: '', prog: '', wish: [], done: {}, phase: 'edit', results: [],
  });
});

const ALLOWED = ['step', 'name', 'major', 'year', 'sem', 'pRegion', 'gpa', 'budget', 'focus', 'past', 'saved', 'chosen', 'prog', 'wish', 'done', 'phase', 'results'];

router.put('/', async (req, res) => {
  const body = req.body || {};
  const state = {};
  for (const k of ALLOWED) if (k in body) state[k] = body[k];
  if (JSON.stringify(state).length > 50000) return res.status(400).json({ error: 'Too much data.' });
  await query(
    `INSERT INTO journeys (student_id, state, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (student_id) DO UPDATE SET state = $2, updated_at = NOW()`,
    [req.user.id, JSON.stringify(state)]
  );
  res.json({ ok: true });
});

export default router;
