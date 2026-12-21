import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Turns a database row into the shape the frontend uses
export async function loadUniversities(viewerId) {
  const unis = (
    await query(
      `SELECT * FROM universities WHERE custom = FALSE OR requested_by = $1 ORDER BY custom, id`,
      [viewerId]
    )
  ).rows;
  const approved = (
    await query(
      `SELECT hc.university_id, hc.id AS host_course_id, hc.title AS partner, ac.code, e.approved_label
       FROM equivalences e
       JOIN host_courses hc ON hc.id = e.host_course_id
       JOIN aui_courses ac ON ac.id = e.aui_course_id
       WHERE e.status = 'approved'
       ORDER BY e.reviewed_at DESC NULLS LAST, e.id`
    )
  ).rows;
  return unis.map((u) => ({
    id: u.slug,
    dbId: u.id,
    name: u.name,
    initials: u.initials,
    city: u.city,
    country: u.country,
    region: u.region,
    lang: u.lang,
    gpa: u.min_gpa === null ? null : Number(u.min_gpa),
    cost: u.cost,
    programs: u.programs,
    tier: u.tier,
    bx: u.bx,
    tile: u.tile,
    focus: u.focus,
    url: u.url,
    noSyllabi: u.no_syllabi,
    dl: u.deadlines,
    documents: u.documents || [],
    sources: u.sources || [],
    lastChecked: u.last_checked,
    needsReview: u.needs_review,
    custom: u.custom,
    program: u.custom_program,
    status: u.status,
    link: u.custom ? u.url : null,
    reason: u.reason,
    approved: approved
      .filter((a) => a.university_id === u.id)
      .map((a) => {
        const [by, when] = (a.approved_label || 'Coordinator, ').split(', ');
        return [a.code, a.partner, by, when || ''];
      }),
  }));
}

router.get('/', async (req, res) => {
  res.json(await loadUniversities(req.user.id));
});

// A student adds their ISEP choice, or asks OIP to approve a new planned leave (PEL) university
router.post('/custom', requireRole('student'), async (req, res) => {
  const { program, name, city = '', country = '', link, reason = '' } = req.body || {};
  if (!['ISEP', 'PEL'].includes(program)) return res.status(400).json({ error: 'Program must be ISEP or PEL.' });
  if (!name?.trim() || !link?.trim()) {
    return res.status(400).json({ error: 'Add the university name and a link to its course catalog or syllabi.' });
  }
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const slug = `custom-${req.user.id}-${Date.now()}`;
  await query(
    `INSERT INTO universities (slug, name, initials, city, country, region, lang, programs, tile, focus, url, custom, custom_program, status, reason, requested_by)
     VALUES ($1, $2, $3, $4, $5, 'Added by you', '[from the catalog]', $6, '#EFEFEA', '[from the catalog link]', $7, TRUE, $8, $9, $10, $11)`,
    [slug, name.trim(), initials, city.trim() || '[city]', country.trim() || '[country]', JSON.stringify([program]),
     link.trim(), program, program === 'PEL' ? 'pending' : 'isep', reason.trim(), req.user.id]
  );
  res.status(201).json({ id: slug, universities: await loadUniversities(req.user.id) });
});

export default router;
