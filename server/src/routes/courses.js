import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// AUI course catalog (everyone can read it)
router.get('/', async (_req, res) => {
  const { rows } = await query('SELECT id, code, title, school, credits, syllabus FROM aui_courses ORDER BY code');
  res.json(rows);
});

function clean(body) {
  const code = String(body.code || '').trim().toUpperCase().replace(/\s+/g, ' ');
  const title = String(body.title || '').trim();
  const syllabus = String(body.syllabus || '').trim();
  const credits = body.credits === '' || body.credits === undefined ? null : Number(body.credits);
  if (!/^[A-Z]{2,4} \d{4}$/.test(code)) return { error: 'Course code should look like CSC 3324.' };
  if (!title || !syllabus) return { error: 'Add a title and a description (syllabus).' };
  if (credits !== null && (isNaN(credits) || credits < 0 || credits > 12)) return { error: 'Credits must be a number.' };
  return { code, title, syllabus, credits };
}

// Coordinators add and edit the AUI courses of their own school
router.post('/', requireRole('coordinator'), async (req, res) => {
  const c = clean(req.body || {});
  if (c.error) return res.status(400).json({ error: c.error });
  const exists = await query('SELECT id FROM aui_courses WHERE code = $1', [c.code]);
  if (exists.rows.length) return res.status(409).json({ error: `${c.code} already exists.` });
  const { rows } = await query(
    `INSERT INTO aui_courses (code, title, school, credits, syllabus) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [c.code, c.title, req.user.school, c.credits, c.syllabus]
  );
  res.status(201).json(rows[0]);
});

router.put('/:id', requireRole('coordinator'), async (req, res) => {
  const course = (await query('SELECT * FROM aui_courses WHERE id = $1', [req.params.id])).rows[0];
  if (!course) return res.status(404).json({ error: 'Course not found.' });
  if (course.school !== req.user.school) return res.status(403).json({ error: 'This course belongs to another school.' });
  const c = clean({ ...req.body, code: course.code });
  if (c.error) return res.status(400).json({ error: c.error });
  const { rows } = await query(
    `UPDATE aui_courses SET title = $1, credits = $2, syllabus = $3 WHERE id = $4 RETURNING *`,
    [c.title, c.credits, c.syllabus, course.id]
  );
  await query('DELETE FROM match_cache WHERE aui_course_id = $1', [course.id]);
  res.json(rows[0]);
});

export default router;
