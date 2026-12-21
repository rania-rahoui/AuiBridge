// AI service for AUIBridge.
// Works with Claude (Anthropic) or Gemini (Google), chosen with AI_PROVIDER.
// If no API key is set or the call fails, it falls back to a simple keyword method
// so the app keeps working (and says clearly that the fallback was used).

const PROVIDER = () => (process.env.AI_PROVIDER || 'gemini').toLowerCase();

async function callClaude(system, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5',
      max_tokens: 800,
      system,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.content.map((b) => b.text || '').join('');
}

async function callGemini(system, prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const url = `${process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
}

function hasKey() {
  return PROVIDER() === 'claude' ? !!process.env.ANTHROPIC_API_KEY : !!process.env.GEMINI_API_KEY;
}

// Sends a prompt to the chosen model and parses the JSON it returns
async function askModelForJson(system, prompt) {
  const text = PROVIDER() === 'claude' ? await callClaude(system, prompt) : await callGemini(system, prompt);
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Model did not return JSON');
  return JSON.parse(match[0]);
}

export function aiStatus() {
  return { provider: PROVIDER(), configured: hasKey() };
}

/* ---------- Keyword fallback ---------- */

const STOPWORDS = new Set(
  'a an and are as at be by for from has have in into is it its of on or that the this to with will students student course topics include including introduction basic basics use using such how their they we our you your also both through about'.split(' ')
);

// Simple word stem so "systems" matches "system" and "structures" matches "structure"
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '');

function keywords(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
      .map(stem)
  );
}

// Used when the AI is not available: compares titles and descriptions word by word
function keywordCompare(host, aui) {
  const a = keywords(`${host.title} ${host.syllabus}`);
  const b = keywords(`${aui.title} ${aui.syllabus}`);
  const shared = [...a].filter((w) => b.has(w));
  const textScore = shared.length / Math.max(1, Math.min(a.size, b.size));
  const ta = keywords(host.title), tb = keywords(aui.title);
  const titleShared = [...tb].filter((w) => ta.has(w)).length;
  const titleScore = tb.size ? titleShared / tb.size : 0;
  const score = Math.min(95, Math.round(100 * Math.max(textScore * 1.6, titleScore * 0.85 + textScore * 0.6)));
  const recommendation = score >= 70 ? 'equivalent' : score >= 50 ? 'partial' : 'not_equivalent';
  return {
    score,
    recommendation,
    reasoning: `Keyword comparison (AI not available): the titles and descriptions share ${shared.length} key terms${
      shared.length ? `, such as ${shared.slice(0, 6).join(', ')}` : ''
    }. A coordinator should check this manually.`,
    source: 'keyword-fallback',
  };
}

/* ---------- Feature 1: course matching ---------- */

const MATCH_SYSTEM = `You help Al Akhawayn University (AUI) students find which course at a partner university could replace an AUI course during an exchange.
You get one AUI course and the partner university's course catalog (code, title, credits, syllabus).
Pick the ONE partner course whose content is closest to the AUI course, by comparing topics, learning outcomes and credits.
Return ONLY a JSON object with these keys:
"code": the partner course code you picked, or null if no course is even partly similar,
"score": integer 0-100 for how much of the AUI course's core content the partner course covers,
"reasoning": 1 or 2 short sentences in plain English naming what matches and what is missing.
Be strict: a high score means most core topics of the AUI course are covered. You never approve anything; a coordinator decides.`;

function keywordBest(aui, hostCourses) {
  let best = null;
  for (const h of hostCourses) {
    const r = keywordCompare(h, aui);
    if (!best || r.score > best.score) best = { ...r, code: h.code, id: h.id };
  }
  return best;
}

// Finds the partner course most similar to an AUI course.
// Returns { code, score, reasoning, source } or null when the catalog is empty.
export async function findBestMatch(aui, hostCourses) {
  if (!hostCourses.length) return null;
  if (!hasKey()) return keywordBest(aui, hostCourses);
  const keyOf = (h) => h.code || `C${h.id}`; // some catalogs have no course codes
  const catalog = hostCourses
    .map((h) => `- ${keyOf(h)} | ${h.title} | ${h.credits ?? '?'} credits | ${h.syllabus}`)
    .join('\n');
  const prompt = `AUI COURSE: ${aui.code} - ${aui.title} (${aui.credits ?? '?'} credits)
Syllabus: ${aui.syllabus}

PARTNER CATALOG:
${catalog}`;
  try {
    const out = await askModelForJson(MATCH_SYSTEM, prompt);
    const picked = hostCourses.find((h) => keyOf(h) === out.code);
    if (!picked) return { code: null, id: null, score: 0, reasoning: String(out.reasoning || 'No similar course found.'), source: PROVIDER() };
    const score = Math.max(0, Math.min(100, parseInt(out.score, 10) || 0));
    return { code: picked.code, id: picked.id, score, reasoning: String(out.reasoning || ''), source: PROVIDER() };
  } catch (err) {
    console.error('AI match failed, using fallback:', err.message);
    return keywordBest(aui, hostCourses);
  }
}

/* ---------- Feature 2: student assistant ---------- */

const ASSISTANT_SYSTEM = `You are the AUIBridge assistant for Al Akhawayn University (AUI) students preparing a bilateral exchange semester.
Answer ONLY from the information given in CONTEXT. Keep answers short, friendly and practical.
Facts about AUI exchanges you can rely on:
- Course equivalences are checked by each AUI school's coordinators, not by the Office of International Programs (OIP).
- The host university usually decides which exchange documents are required.
- Exchange routes are Bilateral, ISEP and PEL (planned leave). ISEP details are on the ISEP website. For PEL, new universities must be approved by OIP.
- Bilateral exchanges can be full (tuition, housing and meal plan paid to AUI), partial (depends on the partner), or tuition only.
If the answer is not in CONTEXT or the facts above, or it needs a human decision (money, visas, special cases), set "confident" to false so the question goes to OIP staff.
Return ONLY a JSON object: {"answer": "...", "confident": true or false}`;

export async function answerQuestion(question, context) {
  if (!hasKey()) {
    return {
      answer: "I can't answer this automatically right now, so I've sent your question to the OIP team. You'll get their answer in your notifications.",
      confident: false,
      source: 'keyword-fallback',
    };
  }
  try {
    const out = await askModelForJson(ASSISTANT_SYSTEM, `CONTEXT:\n${context}\n\nSTUDENT QUESTION: ${question}`);
    return { answer: String(out.answer || ''), confident: out.confident === true, source: PROVIDER() };
  } catch (err) {
    console.error('AI assistant failed, escalating:', err.message);
    return {
      answer: "I couldn't answer this one, so I've sent it to the OIP team. You'll get their answer in your notifications.",
      confident: false,
      source: 'keyword-fallback',
    };
  }
}

/* ---------- Web search (Gemini Google Search grounding / Claude web search) ---------- */

const REGIONS = ['Asia', 'Europe', 'North America', 'Latin America', 'Africa', 'Middle East', 'Oceania'];

function parseJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('The AI did not return JSON');
  return JSON.parse(match[0]);
}

async function geminiSearch(system, prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const url = `${process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com'}/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.1 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const cand = data.candidates?.[0];
  const text = cand?.content?.parts?.map((p) => p.text || '').join('') || '';
  const sources = (cand?.groundingMetadata?.groundingChunks || [])
    .map((c) => c.web).filter(Boolean).map((w) => ({ url: w.uri, title: w.title }));
  return { text, sources };
}

async function claudeSearch(system, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5',
      max_tokens: 4000,
      system,
      messages: [{ role: 'user', content: prompt }],
      tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const sources = [];
  for (const b of data.content) {
    if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) {
      for (const r of b.content) if (r.url) sources.push({ url: r.url, title: r.title });
    }
  }
  return { text, sources };
}

// Asks the model to search the web and answer with JSON. Returns { json, sources }.
async function searchJson(system, prompt) {
  const out = PROVIDER() === 'claude' ? await claudeSearch(system, prompt) : await geminiSearch(system, prompt);
  const seen = new Set();
  const sources = out.sources.filter((s) => s.url && !seen.has(s.url) && seen.add(s.url)).slice(0, 10);
  return { json: parseJson(out.text), sources };
}

export function canSearch() {
  return hasKey();
}

const SUGGEST_SYSTEM = `You help the Office of International Programs (OIP) of Al Akhawayn University (AUI, Morocco) keep information about partner universities up to date.
Search the web, using the university's official pages first (exchange / incoming students / international office pages, fact sheets).
Find information for an AUI undergraduate student going there on a one-semester exchange.
Only give a value when you found it or can estimate it reasonably; otherwise use null or an empty list. Never invent dates.
Return ONLY a JSON object with these keys:
"url": official website,
"city", "country": strings,
"region": one of ${REGIONS.join(', ')},
"lang": teaching language(s) for exchange students, e.g. "English and Spanish",
"focus": main academic areas open to exchange students, separated by " · ",
"min_gpa": minimum GPA on a 4.0 scale if published, else null,
"deadlines": {"fall": [{"month": 1-12, "day": 1-31, "label": "what happens", "source": "page title or URL"}], "spring": [same]} for incoming exchange students (application / nomination / documents / semester start),
"documents": list of documents incoming exchange students must submit,
"cost": {"housing": number, "food": number, "transport": number, "personal": number} estimated monthly costs in Moroccan dirhams (MAD) for a student in that city, or null.`;

// OIP: AI suggestion for a partner university's details
function normalizeSuggestion(json, url, sources) {
  const toRows = (list, sem) => (Array.isArray(list) ? list : [])
    .map((d) => [parseInt(d.month, 10), parseInt(d.day, 10), sem === 'spring' && parseInt(d.month, 10) <= 7 ? 1 : 0, String(d.label || '').trim(), String(d.source || '').trim()])
    .filter((d) => d[0] >= 1 && d[0] <= 12 && d[1] >= 1 && d[1] <= 31 && d[3]);
  const fall = toRows(json.deadlines?.fall, 'fall'), spring = toRows(json.deadlines?.spring, 'spring');
  const c = json.cost;
  const keys = ['housing', 'food', 'transport', 'personal'];
  const cost = c && keys.every((k) => c[k] !== null && c[k] !== undefined && Number.isFinite(Number(c[k]))) ? keys.map((k) => Math.round(Number(c[k]))) : null;
  return {
    url: json.url || url || '', city: json.city || '', country: json.country || '',
    region: REGIONS.includes(json.region) ? json.region : 'Europe',
    lang: json.lang || '', focus: json.focus || '',
    min_gpa: json.min_gpa !== null && json.min_gpa !== undefined && Number.isFinite(Number(json.min_gpa)) ? Number(json.min_gpa) : null,
    deadlines: fall.length || spring.length ? { fall, spring } : null,
    documents: Array.isArray(json.documents) ? json.documents.map(String).slice(0, 20) : [],
    cost, sources,
  };
}

// OIP: AI suggestion for a partner university's details, using Google Search / Claude web search
export async function suggestUniversity(name, url, semester) {
  if (!hasKey()) throw new Error('AI is not configured on the server (no API key).');
  const prompt = `University: ${name}${url ? `\nWebsite: ${url}` : ''}\nThe student would go in ${semester || 'the next academic year'}. Give the most recent published dates.`;
  const { json, sources } = await searchJson(SUGGEST_SYSTEM, prompt);
  return normalizeSuggestion(json, url, sources);
}

const COURSE_SEARCH_SYSTEM = `You help Al Akhawayn University (AUI) students find courses at a partner university that could replace AUI courses during an exchange semester.
Search the partner university's official course catalog / module handbook on the web (undergraduate level, preferably taught in English).
For EACH AUI course given, find the ONE partner course whose content is closest, and compare their topics, learning outcomes and credits.
Return ONLY a JSON object: {"matches": [{"aui_code": "...", "partner_code": "..." or null, "partner_title": "..." or null, "credits": number or null,
"description": "short description of the partner course (main topics)", "url": "link to the course page or catalog", "score": 0-100, "reasoning": "1 or 2 short sentences: what matches and what is missing"}]}.
Use null for partner_code when you could not find a similar course. Be strict with the score. Never invent courses that you did not find.`;

// Matching: search the partner's catalog online for AUI courses. Returns a list of matches.
export async function searchPartnerCourses(uniName, uniUrl, auiList) {
  if (!hasKey()) return null;
  const prompt = `Partner university: ${uniName}${uniUrl ? ` (${uniUrl})` : ''}

AUI courses:
${auiList.map((a) => `- ${a.code} | ${a.title} | ${a.credits ?? '?'} credits | ${a.syllabus}`).join('\n')}`;
  try {
    const { json, sources } = await searchJson(COURSE_SEARCH_SYSTEM, prompt);
    return { matches: Array.isArray(json.matches) ? json.matches : [], sources };
  } catch (err) {
    console.error('AI course search failed:', err.message);
    return null;
  }
}

/* ---------- Free alternative to web search: read the university's own pages ---------- */

const PAGE_HINTS = /exchange|international|incoming|inbound|study.?abroad|mobility|fact.?sheet|global|visiting|partner/i;
const DEEP_HINTS = /incoming|exchange|fact.?sheet|deadline|apply|application|nomination|cost|housing|course/i;

function isSafeUrl(u) {
  try {
    const x = new URL(u);
    if (!['http:', 'https:'].includes(x.protocol)) return false;
    if (process.env.ALLOW_LOCAL_FETCH === 'true') return true; // only for local testing
    return !/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1)/i.test(x.hostname);
  } catch { return false; }
}

// Downloads a web page and returns its readable text and links
async function fetchPage(url) {
  if (!isSafeUrl(url)) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (AUIBridge; university information checker)', accept: 'text/html' } });
    clearTimeout(t);
    if (!res.ok || !(res.headers.get('content-type') || '').includes('text/html')) return null;
    const html = (await res.text()).slice(0, 2_000_000);
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/\s+/g, ' ').trim();
    const links = [];
    for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      try {
        const href = new URL(m[1], res.url).href;
        const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        links.push({ href, text });
      } catch { /* bad link */ }
    }
    const text = html
      .replace(/<(script|style|noscript|svg|header|footer|nav)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ')
      .replace(/\s+/g, ' ').trim();
    return { url: res.url, title, text, links };
  } catch {
    return null;
  }
}

// Collects text from the university's home page and its exchange / international pages
async function gatherUniversityPages(url) {
  const home = await fetchPage(url);
  if (!home) return [];
  const base = new URL(home.url).hostname.split('.').slice(-2).join('.');
  const sameSite = (l) => { try { return new URL(l.href).hostname.endsWith(base); } catch { return false; } };
  const pick = (page, re, n, seen) => page.links
    .filter((l) => sameSite(l) && (re.test(l.text) || re.test(l.href)) && !seen.has(l.href))
    .slice(0, n);

  const pages = [home];
  const seen = new Set([home.url, url]);
  for (const l of pick(home, PAGE_HINTS, 4, seen)) {
    seen.add(l.href);
    const p = await fetchPage(l.href);
    if (p) pages.push(p);
  }
  // One more level down from the exchange pages (incoming students, fact sheets, deadlines)
  for (const p of pages.slice(1)) {
    for (const l of pick(p, DEEP_HINTS, 2, seen)) {
      if (pages.length >= 8) break;
      seen.add(l.href);
      const q = await fetchPage(l.href);
      if (q) pages.push(q);
    }
  }
  return pages;
}

export async function suggestFromWebsite(name, url, semester) {
  if (!hasKey()) throw new Error('AI is not configured on the server (no API key).');
  if (!url) throw new Error('Add the official website first, so the AI can read it.');
  const pages = await gatherUniversityPages(url);
  if (!pages.length) throw new Error('Could not open the website. Check the link.');
  let budget = 45000;
  const parts = [];
  for (const p of pages) {
    const chunk = p.text.slice(0, Math.min(12000, budget));
    budget -= chunk.length;
    parts.push(`=== PAGE: ${p.title || p.url}\nURL: ${p.url}\n${chunk}`);
    if (budget <= 0) break;
  }
  const system = SUGGEST_SYSTEM.replace(
    'Search the web, using the university\'s official pages first (exchange / incoming students / international office pages, fact sheets).',
    'Use ONLY the web page texts given below, taken from the university\'s official website. For "source", give the page title or URL where you found the information.'
  );
  const prompt = `University: ${name}\nWebsite: ${url}\nThe student would go in ${semester || 'the next academic year'}.\n\n${parts.join('\n\n')}`;
  const json = await askModelForJson(system, prompt);
  return normalizeSuggestion(json, url, pages.map((p) => ({ url: p.url, title: p.title })));
}

const COURSE_IMPORT_SYSTEM = `You read pages from a university's course catalog and list the undergraduate courses on them.
Use ONLY the page texts given (web pages or PDF pages). Do not invent courses.
Return ONLY a JSON object: {"courses": [{"code": "...", "title": "...", "credits": number or null, "description": "main topics in 1-3 sentences, from the page", "url": "page URL where you found it"}]}.
List at most 60 courses. If a course has no description on the page, use its title as the description.`;

// Downloads a file (PDF or web page) and returns its type and content
async function fetchRaw(url) {
  if (!isSafeUrl(url)) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (AUIBridge; course catalog reader)' } });
    clearTimeout(t);
    if (!res.ok) return null;
    const type = res.headers.get('content-type') || '';
    if (type.includes('pdf') || /\.pdf($|\?)/i.test(res.url)) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 25 * 1024 * 1024) throw new Error('This PDF is larger than 25 MB.');
      return { kind: 'pdf', buffer: buf, url: res.url };
    }
    return { kind: 'html', url: res.url };
  } catch (err) {
    if (/larger than/.test(err.message)) throw err;
    return null;
  }
}

// Reads the text of each page of a PDF
async function pdfPages(buffer) {
  const { extractText, getDocumentProxy } = await import('unpdf');
  const doc = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(doc, { mergePages: false });
  return text.map((t) => t.replace(/\s+/g, ' ').trim());
}

// Keeps the PDF pages that look like course listings (course codes), preferring the chosen subject
function pickCoursePages(pages, subject, budget = 60000) {
  const codeRe = /\b[A-Z]{2,5}[ -]?\d{3,5}[A-Z]?\b/g;
  const words = String(subject || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const scored = pages.map((t, i) => {
    const codes = (t.match(codeRe) || []).length;
    const low = t.toLowerCase();
    const hits = words.reduce((n, w) => n + (low.split(w).length - 1), 0);
    return { i, t, score: codes + (words.length ? hits * 5 : 0), hits };
  }).filter((p) => p.score > 0 && (!words.length || p.hits > 0 || p.score > 10));
  scored.sort((a, b) => b.score - a.score);
  const chosen = [];
  let used = 0;
  for (const p of scored) {
    if (used + p.t.length > budget) continue;
    chosen.push(p); used += p.t.length;
  }
  return chosen.sort((a, b) => a.i - b.i).map((p) => `--- PDF page ${p.i + 1}\n${p.t}`);
}

const cleanCourses = (json, fallbackUrl) => (Array.isArray(json.courses) ? json.courses : [])
  .filter((c) => c && c.code && c.title)
  .slice(0, 60)
  .map((c) => ({
    code: String(c.code).slice(0, 40), title: String(c.title).slice(0, 200),
    credits: Number.isFinite(Number(c.credits)) && c.credits !== null ? String(Number(c.credits)) : '',
    syllabus: String(c.description || c.title).slice(0, 2000), source_url: c.url || fallbackUrl || null,
  }));

// OIP: read a course catalog (web page, PDF link, or uploaded PDF) and extract the courses with AI.
// "subject" (e.g. "Computer Science") helps pick the right pages in big catalogs.
export async function importCourses({ url, pdfBase64, subject }) {
  if (!hasKey()) throw new Error('AI is not configured on the server (no API key).');
  const subjectLine = subject ? `Only list courses about: ${subject}.\n` : '';

  let pdfBuffer = pdfBase64 ? Buffer.from(pdfBase64, 'base64') : null;
  let sourceUrl = url || null;
  if (!pdfBuffer && url) {
    const raw = await fetchRaw(url);
    if (!raw) throw new Error('Could not open this link. Check it, or download the PDF and upload it instead.');
    if (raw.kind === 'pdf') { pdfBuffer = raw.buffer; sourceUrl = raw.url; }
  }

  if (pdfBuffer) {
    let pages;
    try { pages = await pdfPages(pdfBuffer); } catch { throw new Error('Could not read this PDF. If it is a scan (an image), the text cannot be read.'); }
    const parts = pickCoursePages(pages, subject);
    if (!parts.length) throw new Error(subject ? `No pages about "${subject}" with course codes were found in this PDF.` : 'No course codes were found in this PDF.');
    const json = await askModelForJson(COURSE_IMPORT_SYSTEM, `${subjectLine}Catalog: ${sourceUrl || 'uploaded PDF'}\n\n${parts.join('\n\n')}`);
    return cleanCourses(json, sourceUrl);
  }

  // Web page: read it and the course pages it links to
  const first = await fetchPage(url);
  if (!first) throw new Error('Could not open this page.');
  const pages = [first];
  const host = new URL(first.url).hostname;
  const courseLinks = first.links
    .filter((l) => { try { return new URL(l.href).hostname === host; } catch { return false; } })
    .filter((l) => /course|syllab|module|catalog|curricul/i.test(l.href + ' ' + l.text))
    .slice(0, 4);
  for (const l of courseLinks) {
    const p = await fetchPage(l.href);
    if (p) pages.push(p);
  }
  let budget = 50000;
  const parts = [];
  for (const p of pages) {
    const chunk = p.text.slice(0, Math.min(25000, budget));
    budget -= chunk.length;
    parts.push(`=== PAGE: ${p.title || p.url}\nURL: ${p.url}\n${chunk}`);
    if (budget <= 0) break;
  }
  const json = await askModelForJson(COURSE_IMPORT_SYSTEM, subjectLine + parts.join('\n\n'));
  return cleanCourses(json, first.url);
}
