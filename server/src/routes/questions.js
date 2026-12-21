import { Router } from 'express';
import { query, notify } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { answerQuestion } from '../services/ai.js';
import { loadUniversities } from './universities.js';

const router = Router();
router.use(requireAuth);

const ESCALATED = "I'm not sure about this one, so I sent your question to OIP. You'll get their answer in your notifications.";

// Everything the AI is allowed to answer from: partner universities, approved courses, and answers OIP taught it
async function buildContext(studentId, journey) {
  const unis = await loadUniversities(studentId);
  const typeLabel = { full: 'full exchange (tuition, housing and meal plan paid to AUI)', partial: 'partial exchange', tuition: 'tuition only (housing and food paid there)' };
  const lines = unis.map((u) => {
    const dl = u.dl ? ['fall', 'spring'].map((s) => `${s}: ` + u.dl[s].map((d) => `${d[3]} around month ${d[0]} day ${d[1]}`).join('; ')).join(' | ') : 'deadlines not in AUIBridge yet';
    return [
      `${u.name} (${u.city}, ${u.country}). Programs: ${u.programs.join(', ')}.` + (u.bx ? ` Bilateral type: ${typeLabel[u.bx.type]}.` : ''),
      `Minimum GPA: ${u.gpa ?? 'unknown'}. Teaching language: ${u.lang}. Estimated monthly cost abroad in MAD (housing, food, transport, personal): ${u.cost ? u.cost.join(', ') : 'unknown'}.`,
      `Deadlines: ${dl}.`,
      `Courses approved before: ${u.approved.length ? u.approved.map((a) => `AUI ${a[0]} = ${a[1]}`).join('; ') : 'none'}.`,
    ].join('\n');
  });
  const faq = (await query('SELECT question, answer FROM faq ORDER BY id')).rows;
  const profile = journey ? `Student profile: GPA ${journey.gpa}, semester ${journey.sem}, monthly budget ${journey.budget} MAD, chosen university: ${journey.chosen || 'none yet'}.` : '';
  return [
    profile,
    lines.join('\n\n'),
    faq.length ? 'Answers from OIP staff:\n' + faq.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n') : '',
  ].filter(Boolean).join('\n\n');
}

// Student asks the assistant. The AI answers, or sends the question to OIP if it is not sure.
router.post('/ask', requireRole('student'), async (req, res) => {
  const text = (req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Please type a question.' });
  if (text.length > 1000) return res.status(400).json({ error: 'Please keep your question under 1000 characters.' });

  const journey = (await query('SELECT state FROM journeys WHERE student_id = $1', [req.user.id])).rows[0]?.state;
  const result = await answerQuestion(text, await buildContext(req.user.id, journey));
  const status = result.confident ? 'answered_by_ai' : 'escalated';
  const unis = journey?.chosen ? await loadUniversities(req.user.id) : [];
  const ctx = unis.find((u) => u.id === journey?.chosen)?.name || 'no university yet';
  const { rows } = await query(
    `INSERT INTO questions (student_id, context, text, ai_answer, status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [req.user.id, ctx, text, result.confident ? result.answer : ESCALATED, status]
  );
  res.status(201).json(rows[0]);
});

router.get('/mine', requireRole('student'), async (req, res) => {
  const { rows } = await query('SELECT * FROM questions WHERE student_id = $1 ORDER BY created_at, id', [req.user.id]);
  res.json(rows);
});

// OIP: questions the AI could not answer (and the ones it did)
router.get('/', requireRole('oip'), async (_req, res) => {
  const { rows } = await query(
    `SELECT q.*, s.name AS student_name FROM questions q JOIN users s ON s.id = q.student_id
     WHERE q.status <> 'answered_by_ai' ORDER BY (q.status = 'escalated') DESC, q.created_at DESC`
  );
  res.json(rows);
});

// OIP answers. If "teach" is on, the answer is added to the AI's knowledge for next time.
router.patch('/:id', requireRole('oip'), async (req, res) => {
  const answer = (req.body?.answer || '').trim();
  const teach = req.body?.teach !== false;
  if (!answer) return res.status(400).json({ error: 'Please write an answer.' });
  const { rows } = await query(
    `UPDATE questions SET oip_answer = $1, status = 'answered_by_oip', answered_by = $2, answered_at = NOW()
     WHERE id = $3 RETURNING *`,
    [answer, req.user.id, req.params.id]
  );
  const q = rows[0];
  if (!q) return res.status(404).json({ error: 'Question not found.' });
  if (teach) await query('INSERT INTO faq (question, answer, created_by) VALUES ($1, $2, $3)', [q.text, answer, req.user.id]);
  await notify(q.student_id, `OIP answered your question: ${answer}`);
  res.json(q);
});

export default router;
