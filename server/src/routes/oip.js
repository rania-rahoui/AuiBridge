import { Router } from 'express';
import { query, notify } from '../db.js';
import bcrypt from 'bcryptjs';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { suggestUniversity, suggestFromWebsite, importCourses } from '../services/ai.js';

const router = Router();
router.use(requireAuth, requireRole('oip'));

// Planned leave universities students asked OIP to approve
router.get('/university-requests', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.city, u.country, u.url AS link, u.reason, u.status, s.name AS student
     FROM universities u JOIN users s ON s.id = u.requested_by
     WHERE u.custom = TRUE AND u.custom_program = 'PEL' ORDER BY u.created_at DESC`
  );
  res.json(rows);
});

router.patch('/university-requests/:id', async (req, res) => {
  const { status } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Status must be approved or rejected.' });
  const { rows } = await query(
    `UPDATE universities SET status = $1 WHERE id = $2 AND custom = TRUE AND custom_program = 'PEL' RETURNING *`,
    [status, req.params.id]
  );
  const u = rows[0];
  if (!u) return res.status(404).json({ error: 'Request not found.' });
  await notify(
    u.requested_by,
    status === 'approved'
      ? `OIP approved ${u.name} for your planned leave.`
      : `OIP did not approve ${u.name}. Open the assistant or contact OIP to see other options.`
  );
  res.json({ ok: true });
});

// Partner universities list (dates and documents students see)
router.get('/partners', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.slug, u.name, u.city, u.country, u.url, u.programs, u.deadlines, u.documents, u.no_syllabi, u.needs_review, u.last_checked,
       (SELECT COUNT(*)::int FROM host_courses hc WHERE hc.university_id = u.id) AS course_count
     FROM universities u WHERE u.custom = FALSE ORDER BY u.id`
  );
  res.json(rows);
});

// OIP confirms a partner's information was checked and is up to date
router.patch('/partners/:id/confirm', async (req, res) => {
  await query('UPDATE universities SET needs_review = FALSE, last_checked = NOW() WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

/* ---------- Partner university editor ---------- */

const REGIONS = ['Asia', 'Europe', 'North America', 'Latin America', 'Africa', 'Middle East', 'Oceania'];

function toDeadlines(rows) {
  const out = { fall: [], spring: [] };
  for (const r of rows || []) {
    const sem = r.semester === 'spring' ? 'spring' : 'fall';
    const m = parseInt(r.month, 10), d = parseInt(r.day, 10);
    const label = String(r.label || '').trim();
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31 && label)) continue;
    // Spring deadlines from August to December fall in the year before the semester
    const yearOffset = sem === 'spring' && m <= 7 ? 1 : 0;
    out[sem].push([m, d, yearOffset, label, String(r.source || '').trim() || 'University website']);
  }
  return out.fall.length || out.spring.length ? out : null;
}

function cleanUniversity(b) {
  const name = String(b.name || '').trim();
  if (!name) return { error: 'Add the university name.' };
  const programs = (b.programs || []).filter((p) => ['Bilateral', 'ISEP', 'PEL'].includes(p));
  if (!programs.length) return { error: 'Choose at least one program.' };
  const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
  const cost = (b.cost || []).map(num);
  const bx = programs.includes('Bilateral') && ['full', 'partial', 'tuition'].includes(b.bxType)
    ? { type: b.bxType, housing: b.bxType === 'partial' ? !!b.bxHousing : undefined, food: b.bxType === 'partial' ? !!b.bxFood : undefined, note: String(b.bxNote || '').trim() || undefined }
    : null;
  if (bx && bx.type === 'partial' && !bx.note) bx.note = `Tuition${bx.housing ? ' and housing' : ''}${bx.food ? ' and meal plan' : ''} paid to AUI. The rest is paid there.`;
  return {
    name,
    initials: name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('') || name.slice(0, 2).toUpperCase(),
    city: String(b.city || '').trim(), country: String(b.country || '').trim(),
    region: REGIONS.includes(b.region) ? b.region : 'Europe',
    lang: String(b.lang || '').trim(), gpa: num(b.gpa), url: String(b.url || '').trim(), focus: String(b.focus || '').trim(),
    programs, bx, tier: ['+', '=', '−'].includes(b.tier) ? b.tier : null,
    cost: cost.length === 4 && cost.every((c) => c !== null) ? cost : null,
    deadlines: toDeadlines(b.deadlines),
    documents: (b.documents || []).map((d) => String(d).trim()).filter(Boolean).slice(0, 30),
    sources: (b.sources || []).filter((x) => x && x.url).slice(0, 20),
  };
}

async function saveCourses(universityId, courses) {
  const current = (await query('SELECT id FROM host_courses WHERE university_id = $1', [universityId])).rows.map((r) => r.id);
  const keep = new Set();
  for (const c of courses || []) {
    const code = String(c.code || '').trim(), title = String(c.title || '').trim(), syllabus = String(c.syllabus || '').trim();
    if (!title || !syllabus) continue;
    const credits = c.credits === '' || c.credits === null || isNaN(Number(c.credits)) ? null : Number(c.credits);
    if (c.id && current.includes(Number(c.id))) {
      await query('UPDATE host_courses SET code = $1, title = $2, credits = $3, syllabus = $4, source_url = $5 WHERE id = $6',
        [code, title, credits, syllabus, c.source_url || null, c.id]);
      keep.add(Number(c.id));
    } else {
      const r = await query(
        'INSERT INTO host_courses (university_id, code, title, credits, syllabus, source_url, added_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [universityId, code, title, credits, syllabus, c.source_url || null, c.added_by || 'oip']
      );
      keep.add(r.rows[0].id);
    }
  }
  // Remove courses OIP deleted, unless a request or decision already uses them
  for (const id of current) {
    if (keep.has(id)) continue;
    const used = await query('SELECT 1 FROM equivalences WHERE host_course_id = $1 LIMIT 1', [id]);
    if (!used.rows.length) await query('DELETE FROM host_courses WHERE id = $1', [id]);
  }
  await query('DELETE FROM match_cache WHERE university_id = $1', [universityId]);
}

const toEditor = async (u) => {
  const courses = (await query('SELECT id, code, title, credits, syllabus, source_url FROM host_courses WHERE university_id = $1 ORDER BY code', [u.id])).rows;
  return { ...u, courses };
};

router.get('/universities/:id', async (req, res) => {
  const u = (await query('SELECT * FROM universities WHERE id = $1 AND custom = FALSE', [req.params.id])).rows[0];
  if (!u) return res.status(404).json({ error: 'University not found.' });
  res.json(await toEditor(u));
});

router.post('/universities', async (req, res) => {
  const u = cleanUniversity(req.body || {});
  if (u.error) return res.status(400).json({ error: u.error });
  const slug = u.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '-' + Date.now().toString(36);
  const { rows } = await query(
    `INSERT INTO universities (slug, name, initials, city, country, region, lang, min_gpa, cost, programs, tier, bx, tile, focus, url, deadlines, documents, sources, last_checked)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'#E3EFE7',$13,$14,$15,$16,$17,NOW()) RETURNING *`,
    [slug, u.name, u.initials, u.city, u.country, u.region, u.lang, u.gpa, u.cost && JSON.stringify(u.cost), JSON.stringify(u.programs),
     u.tier, u.bx && JSON.stringify(u.bx), u.focus, u.url, u.deadlines && JSON.stringify(u.deadlines), JSON.stringify(u.documents), JSON.stringify(u.sources)]
  );
  await saveCourses(rows[0].id, req.body.courses);
  res.status(201).json(await toEditor(rows[0]));
});

router.put('/universities/:id', async (req, res) => {
  const u = cleanUniversity(req.body || {});
  if (u.error) return res.status(400).json({ error: u.error });
  const { rows } = await query(
    `UPDATE universities SET name=$1, initials=$2, city=$3, country=$4, region=$5, lang=$6, min_gpa=$7, cost=$8, programs=$9, tier=$10, bx=$11,
       focus=$12, url=$13, deadlines=$14, documents=$15, sources=$16, needs_review=FALSE, last_checked=NOW()
     WHERE id=$17 AND custom = FALSE RETURNING *`,
    [u.name, u.initials, u.city, u.country, u.region, u.lang, u.gpa, u.cost && JSON.stringify(u.cost), JSON.stringify(u.programs),
     u.tier, u.bx && JSON.stringify(u.bx), u.focus, u.url, u.deadlines && JSON.stringify(u.deadlines), JSON.stringify(u.documents),
     JSON.stringify(u.sources), req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'University not found.' });
  await saveCourses(rows[0].id, req.body.courses);
  res.json(await toEditor(rows[0]));
});

// AI web search fills in a university's details for OIP to check
router.post('/ai-suggest', async (req, res) => {
  const { name, url, semester } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Type the university name first.' });
  // 1) Free way first: read the university's own website and let the AI pick out the details.
  // 2) If that does not work, try the AI's web search (Google Search / Claude web search), which has smaller free limits.
  const errors = [];
  const quota = (m) => /429|quota|RESOURCE_EXHAUSTED/i.test(m);
  if (url?.trim()) {
    try {
      return res.json({ ...(await suggestFromWebsite(name.trim(), url.trim(), semester)), method: 'website' });
    } catch (err) {
      console.error('AI fill from website failed:', err.message);
      errors.push(err.message);
    }
  }
  try {
    return res.json({ ...(await suggestUniversity(name.trim(), (url || '').trim(), semester)), method: 'search' });
  } catch (err) {
    console.error('AI suggest with web search failed:', err.message);
    errors.push(err.message);
  }
  const msg = errors.some(quota)
    ? 'The free AI limit was reached. Wait a few minutes (or until tomorrow for the daily limit), or fill in the form by hand.'
    : errors.find((e) => /website|link/i.test(e)) || 'The AI could not find this information. Fill in the form by hand.';
  res.status(502).json({ error: msg });
});

// AI reads a course catalog (web page, PDF link or uploaded PDF) and lists its courses for OIP to check
router.post('/ai-courses', async (req, res) => {
  const url = String(req.body?.url || '').trim();
  const pdfBase64 = req.body?.pdfBase64 || null;
  const subject = String(req.body?.subject || '').trim().slice(0, 100);
  if (!pdfBase64 && !/^https?:\/\//i.test(url)) return res.status(400).json({ error: 'Paste a link to the catalog (web page or PDF), or upload the PDF.' });
  try {
    const courses = await importCourses({ url, pdfBase64, subject });
    if (!courses.length) return res.status(422).json({ error: 'No courses found. Try the page or PDF that lists the courses with their codes, or add a subject.' });
    res.json({ courses });
  } catch (err) {
    console.error('AI course import failed:', err.message);
    const quota = /429|quota|RESOURCE_EXHAUSTED/i.test(err.message);
    res.status(502).json({ error: quota ? 'The free AI limit was reached. Try again later.' : /^(Could not|No |This PDF)/.test(err.message) ? err.message : 'The AI could not read courses from this catalog.' });
  }
});

/* ---------- Student progress ---------- */

// Every student with where they are in their exchange journey
router.get('/students', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.created_at, j.state, j.updated_at,
       uni.name AS university,
       (SELECT COUNT(*)::int FROM equivalences e WHERE e.requested_by = u.id AND e.status = 'approved') AS approved,
       (SELECT COUNT(*)::int FROM equivalences e WHERE e.requested_by = u.id AND e.status = 'waiting') AS waiting,
       (SELECT COUNT(*)::int FROM equivalences e WHERE e.requested_by = u.id AND e.status = 'rejected') AS rejected,
       (SELECT COUNT(*)::int FROM questions q WHERE q.student_id = u.id AND q.status = 'escalated') AS open_questions
     FROM users u
     LEFT JOIN journeys j ON j.student_id = u.id
     LEFT JOIN universities uni ON uni.slug = j.state->>'chosen'
     WHERE u.role = 'student'
     ORDER BY j.updated_at DESC NULLS LAST, u.created_at DESC`
  );
  res.json(rows.map((r) => {
    const st = r.state || {};
    return {
      id: r.id, name: r.name, email: r.email, major: st.major || '', semester: st.sem || '',
      step: st.step || 1, university: r.university || '', program: st.prog || '',
      wish: (st.wish || []).length, approved: r.approved, waiting: r.waiting, rejected: r.rejected,
      docsDone: Object.values(st.done || {}).filter(Boolean).length, openQuestions: r.open_questions,
      lastActive: r.updated_at || r.created_at,
    };
  }));
});

/* ---------- Staff accounts ---------- */

router.get('/staff', async (_req, res) => {
  const { rows } = await query(`SELECT id, name, email, role, school, title FROM users WHERE role IN ('coordinator', 'oip') ORDER BY role DESC, school, name`);
  res.json(rows);
});

router.post('/staff', async (req, res) => {
  const { name, email, role, school, password } = req.body || {};
  if (!name?.trim() || !email?.trim()) return res.status(400).json({ error: 'Add a name and an email.' });
  if (!/@aui\.ma$/i.test(email)) return res.status(400).json({ error: 'Staff accounts need an @aui.ma email.' });
  if (!['coordinator', 'oip'].includes(role)) return res.status(400).json({ error: 'Role must be coordinator or OIP staff.' });
  if (role === 'coordinator' && !['SSE', 'SBA', 'SHSS'].includes(school)) return res.status(400).json({ error: 'Choose the coordinator\'s school.' });
  if (!password || password.length < 8) return res.status(400).json({ error: 'The first password must be at least 8 characters.' });
  const exists = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (exists.rows.length) return res.status(409).json({ error: 'An account with this email already exists.' });
  const title = role === 'oip' ? 'OIP staff' : `${school} coordinator`;
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role, school, title) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, role, school, title`,
    [name.trim(), email.toLowerCase(), await bcrypt.hash(password, 10), role, role === 'coordinator' ? school : null, title]
  );
  res.status(201).json(rows[0]);
});

export default router;
