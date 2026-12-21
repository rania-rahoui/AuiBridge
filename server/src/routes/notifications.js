import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { rows } = await query('SELECT id, text, seen, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 50', [req.user.id]);
  res.json(rows);
});

router.post('/seen', async (req, res) => {
  await query('UPDATE notifications SET seen = TRUE WHERE user_id = $1', [req.user.id]);
  res.json({ ok: true });
});

export default router;
