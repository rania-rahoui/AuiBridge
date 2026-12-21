import { Router } from 'express';
import { query, notify } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const DETAIL = `
  SELECT e.id, e.status, e.ai_score, e.ai_reasoning, e.ai_source, e.reviewer_comment, e.created_at, e.reviewed_at, e.requested_by,
         hc.id AS host_course_id, hc.code AS host_code, hc.title AS partner, hc.credits AS host_credits, hc.syllabus AS host_syllabus, hc.source_url AS host_source,
         u.slug AS university, u.name AS uni,
         ac.code, ac.title, ac.credits AS aui_credits, ac.syllabus AS aui_syllabus, ac.school,
         s.name AS student
  FROM equivalences e
  JOIN host_courses hc ON hc.id = e.host_course_id
  JOIN universities u ON u.id = hc.university_id
  JOIN aui_courses ac ON ac.id = e.aui_course_id
  LEFT JOIN users s ON s.id = e.requested_by`;

// Student sends an AI match to their school coordinator
router.post('/', requireRole('student'), async (req, res) => {
  const { hostCourseId, code, score, reasoning } = req.body || {};
  const aui = (await query('SELECT id FROM aui_courses WHERE code = $1', [code])).rows[0];
  const host = (await query('SELECT id FROM host_courses WHERE id = $1', [hostCourseId])).rows[0];
  if (!aui || !host) return res.status(400).json({ error: 'Course not found.' });

  const existing = (await query('SELECT * FROM equivalences WHERE host_course_id = $1 AND aui_course_id = $2', [host.id, aui.id])).rows[0];
  if (existing && existing.status !== 'rejected') return res.json({ id: existing.id, status: existing.status });

  const { rows } = await query(
    `INSERT INTO equivalences (host_course_id, aui_course_id, status, ai_score, ai_reasoning, ai_source, requested_by)
     VALUES ($1, $2, 'waiting', $3, $4, 'ai', $5)
     ON CONFLICT (host_course_id, aui_course_id) DO UPDATE
       SET status = 'waiting', ai_score = $3, ai_reasoning = $4, requested_by = $5, reviewed_by = NULL, reviewer_comment = NULL, reviewed_at = NULL, created_at = NOW()
     RETURNING id, status`,
    [host.id, aui.id, score ?? null, reasoning ?? null, req.user.id]
  );
  res.status(201).json(rows[0]);
});

// Student proposes a partner course themselves (when AI found nothing or the course list is missing)
router.post('/propose', requireRole('student'), async (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim().slice(0, 200);
  const description = String(b.description || '').trim().slice(0, 4000);
  const link = String(b.link || '').trim().slice(0, 500);
  const hostCode = String(b.hostCode || '').trim().slice(0, 40);
  const note = String(b.note || '').trim().slice(0, 1000);
  const credits = b.credits === '' || b.credits == null ? null : Number(b.credits);
  if (!title || !description) return res.status(400).json({ error: 'Add the course title and its description.' });
  if (!/^https?:\/\/\S+$/i.test(link)) return res.status(400).json({ error: 'Add a link to the official course page (starting with http).' });
  if (credits !== null && !(credits > 0 && credits < 40)) return res.status(400).json({ error: 'Credits must be a number.' });

  const aui = (await query('SELECT id FROM aui_courses WHERE code = $1', [b.code])).rows[0];
  const uni = (await query('SELECT id FROM universities WHERE slug = $1', [b.university])).rows[0];
  if (!aui || !uni) return res.status(400).json({ error: 'Course or university not found.' });

  let host = (await query('SELECT id FROM host_courses WHERE university_id = $1 AND lower(title) = lower($2) AND code = $3', [uni.id, title, hostCode])).rows[0];
  if (!host) {
    host = (await query(
      `INSERT INTO host_courses (university_id, code, title, credits, syllabus, source_url, added_by) VALUES ($1, $2, $3, $4, $5, $6, 'student') RETURNING id`,
      [uni.id, hostCode, title, credits, description, link]
    )).rows[0];
  }
  const reason = note ? `Proposed by the student: ${note}` : 'Proposed by the student (no AI match was found).';
  const { rows } = await query(
    `INSERT INTO equivalences (host_course_id, aui_course_id, status, ai_score, ai_reasoning, ai_source, requested_by)
     VALUES ($1, $2, 'waiting', NULL, $3, 'student', $4)
     ON CONFLICT (host_course_id, aui_course_id) DO UPDATE
       SET status = 'waiting', ai_reasoning = $3, ai_source = 'student', requested_by = $4, reviewed_by = NULL, reviewer_comment = NULL, reviewed_at = NULL, created_at = NOW()
     RETURNING id, status`,
    [host.id, aui.id, reason, req.user.id]
  );
  res.status(201).json(rows[0]);
});

// The student's own requests (to show their status in "Review and approval")
router.get('/mine', requireRole('student'), async (req, res) => {
  const { rows } = await query(`${DETAIL} WHERE e.requested_by = $1 ORDER BY e.created_at DESC`, [req.user.id]);
  res.json(rows);
});

// Coordinator: all requests for courses of their school
router.get('/review', requireRole('coordinator'), async (req, res) => {
  const { rows } = await query(
    `${DETAIL} WHERE ac.school = $1 AND e.requested_by IS NOT NULL ORDER BY e.created_at DESC`,
    [req.user.school]
  );
  res.json(rows);
});

function semesterLabel(d = new Date()) {
  const m = d.getMonth();
  return `${m < 5 ? 'Spring' : m < 7 ? 'Summer' : 'Fall'} ${d.getFullYear()}`;
}

// Coordinator approves, rejects, or undoes a decision (status "waiting")
router.patch('/:id', requireRole('coordinator'), async (req, res) => {
  const { status, comment = '' } = req.body || {};
  if (!['approved', 'rejected', 'waiting'].includes(status)) return res.status(400).json({ error: 'Unknown status.' });
  const eq = (await query(`${DETAIL} WHERE e.id = $1`, [req.params.id])).rows[0];
  if (!eq) return res.status(404).json({ error: 'Request not found.' });
  if (eq.school !== req.user.school) return res.status(403).json({ error: 'This course belongs to another school.' });

  const me = (await query('SELECT name, title FROM users WHERE id = $1', [req.user.id])).rows[0];
  const decided = status !== 'waiting';
  await query(
    `UPDATE equivalences SET status = $1, reviewer_comment = $2, reviewed_by = $3, reviewed_at = $4, approved_label = $5 WHERE id = $6`,
    [status, decided ? comment.trim() || null : null, decided ? req.user.id : null, decided ? new Date() : null,
     status === 'approved' ? `${me.title || 'Coordinator'}, ${semesterLabel()}` : null, eq.id]
  );
  if (decided) {
    await notify(
      eq.requested_by,
      `Your ${eq.school} coordinator ${status} ${eq.code} ${eq.title} at ${eq.uni}.${comment.trim() ? ` Comment: ${comment.trim()}` : ''}`
    );
  }
  res.json((await query(`${DETAIL} WHERE e.id = $1`, [eq.id])).rows[0]);
});

export default router;
