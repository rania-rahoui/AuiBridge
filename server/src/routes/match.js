import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { findBestMatch, searchPartnerCourses } from '../services/ai.js';

const router = Router();
router.use(requireAuth, requireRole('student'));

const MIN_SCORE = 50;          // below this, we tell the student there is no good match
const CACHE_DAYS = 30;         // reuse AI results for a month to save AI requests

const resultFromHost = (aui, uni, host, score, reasoning, source) => ({
  code: aui.code, title: aui.title, kind: 'ai', hostCourseId: host.id, hostCode: host.code, partnerTitle: host.title,
  partner: `${host.code ? host.code + ' ' : ''}${host.title} at ${uni.name}`, score, reasoning, source, sourceUrl: host.source_url || null,
  note: 'Needs coordinator approval',
});
const noMatch = (aui, reasoning) => ({ code: aui.code, title: aui.title, kind: 'none', partner: 'No similar course found', note: 'Ask the assistant for other options', reasoning });

// Runs AI course matching for the student's wish list at one university.
// 1. Courses approved before at this university are shown as approved.
// 2. Otherwise the AI compares the AUI course with the university's course list in AUIBridge.
// 3. If there is no good match there, the AI searches the university's catalog on the web
//    and saves the course it finds (with its link) so coordinators and OIP can check it.
router.post('/', async (req, res) => {
  const { university, codes } = req.body || {};
  if (!Array.isArray(codes) || codes.length === 0) return res.status(400).json({ error: 'Add at least one course to your wish list first.' });
  if (codes.length > 12) return res.status(400).json({ error: 'Please match at most 12 courses at a time.' });

  const uni = (await query('SELECT * FROM universities WHERE slug = $1', [university])).rows[0];
  if (!uni) return res.status(404).json({ error: 'University not found.' });

  let hostCourses = (await query('SELECT * FROM host_courses WHERE university_id = $1 ORDER BY code', [uni.id])).rows;
  const results = {};
  const toSearch = [];

  for (const code of codes) {
    const aui = (await query('SELECT * FROM aui_courses WHERE code = $1', [code])).rows[0];
    if (!aui) continue;

    const approved = (
      await query(
        `SELECT e.approved_label, hc.code, hc.title FROM equivalences e JOIN host_courses hc ON hc.id = e.host_course_id
         WHERE e.aui_course_id = $1 AND hc.university_id = $2 AND e.status = 'approved' LIMIT 1`,
        [aui.id, uni.id]
      )
    ).rows[0];
    if (approved) {
      results[code] = { code, title: aui.title, kind: 'ok', partner: `${approved.code ? approved.code + ' ' : ''}${approved.title} at ${uni.name}`, note: `By ${approved.approved_label}` };
      continue;
    }

    const cached = (
      await query(
        `SELECT result FROM match_cache WHERE university_id = $1 AND aui_course_id = $2 AND created_at > NOW() - ($3 || ' days')::interval`,
        [uni.id, aui.id, String(CACHE_DAYS)]
      )
    ).rows[0];
    if (cached) { results[code] = cached.result; continue; }

    if (hostCourses.length) {
      const best = await findBestMatch(aui, hostCourses);
      const host = best && hostCourses.find((h) => h.id === best.id);
      if (host && best.score >= MIN_SCORE) {
        results[code] = resultFromHost(aui, uni, host, best.score, best.reasoning, best.source);
        continue;
      }
    }
    toSearch.push(aui);
  }

  // Search the partner's catalog on the web for the courses still without a match
  if (toSearch.length) {
    const found = await searchPartnerCourses(uni.name, uni.custom ? uni.url : uni.url, toSearch);
    for (const aui of toSearch) {
      const m = found?.matches.find((x) => x.aui_code === aui.code);
      if (!found) {
        results[aui.code] = {
          code: aui.code, title: aui.title, kind: 'unknown', partner: 'Course list not in AUIBridge yet',
          note: hostCourses.length ? 'No close course in the list. OIP can add more courses.' : 'OIP can add the course list from the university catalog',
        };
        continue;
      }
      const score = Math.max(0, Math.min(100, parseInt(m?.score, 10) || 0));
      if (!m || !m.partner_code || !m.partner_title || score < MIN_SCORE) {
        results[aui.code] = noMatch(aui, m?.reasoning);
      } else {
        let host = hostCourses.find((h) => h.code && h.code === m.partner_code);
        if (!host) {
          host = (
            await query(
              `INSERT INTO host_courses (university_id, code, title, credits, syllabus, source_url, added_by)
               VALUES ($1, $2, $3, $4, $5, $6, 'ai-search') RETURNING *`,
              [uni.id, String(m.partner_code).slice(0, 40), String(m.partner_title).slice(0, 200),
               Number.isFinite(Number(m.credits)) ? Number(m.credits) : null,
               String(m.description || m.partner_title).slice(0, 2000), m.url || found.sources[0]?.url || null]
            )
          ).rows[0];
          hostCourses = [...hostCourses, host];
        }
        results[aui.code] = resultFromHost(aui, uni, host, score, String(m.reasoning || ''), 'ai-search');
      }
      await query(
        `INSERT INTO match_cache (university_id, aui_course_id, result) VALUES ($1, $2, $3)
         ON CONFLICT (university_id, aui_course_id) DO UPDATE SET result = $3, created_at = NOW()`,
        [uni.id, aui.id, JSON.stringify(results[aui.code])]
      );
    }
  }

  res.json(codes.filter((c) => results[c]).map((c) => results[c]));
});

export default router;
