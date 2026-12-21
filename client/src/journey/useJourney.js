// All the screen logic for AUIBridge: loads data from the API, keeps the student's journey in sync,
// and computes the values the view (JourneyView.jsx) displays.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const PERSISTED = ['step', 'name', 'major', 'year', 'sem', 'pRegion', 'gpa', 'budget', 'focus', 'past', 'saved', 'chosen', 'prog', 'wish', 'done', 'phase', 'results'];

const UI_DEFAULTS = {
  coordTab: 'pending', oipTab: 'questions',
  uSearch: '', fRegion: 'All regions', fProg: 'All', budgetOnly: false,
  addOpen: false, addProg: 'PEL', fName: '', fCity: '', fCountry: '', fLink: '', fReason: '', fErr: '',
  query: '', afilter: '', tab: 'match', openDoc: null,
  assist: false, draftMsg: '', asking: false, matching: false, error: '',
  sel: '', comment: '', propFor: null, prop: { title: '', hostCode: '', credits: '', link: '', description: '', note: '' }, propErr: '', propBusy: false, drafts: {}, teach: {}, notifOpen: false,
  editing: null, editor: null, editorErr: '', editorBusy: false, aiFilling: false, aiNote: '', catalogUrl: '', catalogSubject: '', catalogFile: null, importing: false, importNote: '',
  staffForm: { name: '', email: '', role: 'coordinator', school: 'SSE', password: '' }, staffErr: '', staffOk: '',
  courseForm: { id: null, code: '', title: '', credits: '3', syllabus: '' }, courseErr: '', courseOk: '',
};

const SCHOOL_NAMES = { SSE: 'School of Science and Engineering', SBA: 'School of Business Administration', SHSS: 'School of Humanities and Social Sciences' };
const MAJORS = {
  SSE: ['Computer Science', 'Engineering and Management Science', 'General Engineering', 'Renewable Energy Systems Engineering'],
  SBA: ['Business Administration'],
  SHSS: ['International Studies', 'Communication Studies', 'Environmental Studies and Sustainability', 'Psychology', 'Territorial Planning and Management', 'Human Resource Development'],
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// University row from the API -> editor form state
function toEditorState(u) {
  const rows = [];
  for (const sem of ['fall', 'spring']) for (const d of (u?.deadlines?.[sem] || [])) rows.push({ semester: sem, month: d[0], day: String(d[1]), label: d[3], source: d[4] || '' });
  return {
    id: u?.id || null, name: u?.name || '', url: u?.url || '', city: u?.city || '', country: u?.country || '', region: u?.region || 'Europe',
    gpa: u?.min_gpa ?? '', lang: u?.lang || '', focus: u?.focus || '', programs: u?.programs || ['Bilateral'],
    bxType: u?.bx?.type || '', bxHousing: !!u?.bx?.housing, bxFood: !!u?.bx?.food, tier: u?.tier || '',
    cost: u?.cost ? u.cost.map(String) : ['', '', '', ''], deadlines: rows,
    documentsText: (u?.documents || []).join('\n'), courses: (u?.courses || []).map((c) => ({ ...c, credits: c.credits === null ? '' : String(Number(c.credits)) })),
    sources: u?.sources || [],
  };
}

export function useJourney() {
  const { user, logout } = useAuth();
  const role = user.role === 'coordinator' ? 'coord' : user.role;

  const [j, setJ] = useState(null); // persisted journey state (student)
  const [ui, setUi] = useState(UI_DEFAULTS);
  const [data, setData] = useState({ unis: [], catalog: [], myReqs: [], questions: [], notifs: [], review: [], oipQ: [], uniReqs: [], partners: [], staff: [], students: [] });
  const [aiConfigured, setAiConfigured] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const setUI = (patch) => setUi((u) => ({ ...u, ...(typeof patch === 'function' ? patch(u) : patch) }));
  const setJourney = (patch) => setJ((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  const fail = (e) => setUI({ error: e.message || String(e) });

  /* ---------- loading ---------- */
  const load = useCallback(async () => {
    try {
      const notifs = await api('/notifications');
      if (role === 'student') {
        const [unis, catalog, journey, myReqs, questions] = await Promise.all([
          api('/universities'), api('/aui-courses'), api('/journey'), api('/equivalences/mine'), api('/questions/mine'),
        ]);
        setData((d) => ({ ...d, unis, catalog, myReqs, questions, notifs }));
        setJ(journey);
      } else if (role === 'coord') {
        const [review, catalog] = await Promise.all([api('/equivalences/review'), api('/aui-courses')]);
        setData((d) => ({ ...d, review, catalog, notifs }));
      } else {
        const [unis, oipQ, uniReqs, partners, staff, students] = await Promise.all([
          api('/universities'), api('/questions'), api('/oip/university-requests'), api('/oip/partners'), api('/oip/staff'), api('/oip/students'),
        ]);
        setData((d) => ({ ...d, unis, oipQ, uniReqs, partners, staff, students, notifs }));
        api('/health').then((h) => setAiConfigured(!!h.ai?.configured)).catch(() => {});
      }
      setLoaded(true);
    } catch (e) {
      fail(e);
    }
  }, [role, user.id]);

  useEffect(() => {
    setLoaded(false);
    setJ(null);
    setUi(UI_DEFAULTS);
    load();
  }, [load]);

  // Check for new notifications and answers every 20 seconds
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const notifs = await api('/notifications');
        setData((d) => ({ ...d, notifs }));
        if (role === 'student') {
          const [questions, myReqs] = await Promise.all([api('/questions/mine'), api('/equivalences/mine')]);
          setData((d) => ({ ...d, questions, myReqs }));
        }
      } catch { /* ignore polling errors */ }
    }, 20000);
    return () => clearInterval(t);
  }, [role, user.id]);

  // Save the journey (debounced) whenever it changes
  const firstSave = useRef(true);
  useEffect(() => {
    if (!j || role !== 'student') return;
    if (firstSave.current) { firstSave.current = false; return; }
    const t = setTimeout(() => {
      const body = {};
      for (const k of PERSISTED) body[k] = j[k];
      api('/journey', { method: 'PUT', body }).catch(fail);
    }, 400);
    return () => clearTimeout(t);
  }, [j, role]);

  const refresh = async (...keys) => {
    const map = {
      unis: '/universities', myReqs: '/equivalences/mine', questions: '/questions/mine', notifs: '/notifications',
      review: '/equivalences/review', oipQ: '/questions', uniReqs: '/oip/university-requests', partners: '/oip/partners',
      staff: '/oip/staff', catalog: '/aui-courses', students: '/oip/students',
    };
    const vals = await Promise.all(keys.map((k) => api(map[k])));
    setData((d) => { const n = { ...d }; keys.forEach((k, i) => { n[k] = vals[i]; }); return n; });
  };

  if (!loaded || (role === 'student' && !j)) {
    return { loading: true, error: ui.error, logout };
  }

  /* ---------- the values below follow the prototype's logic ---------- */
  const s = { ...(j || {}), ...ui, role };
  const U = data.unis;
  const uni = (id) => U.find((u) => u.id === id);
  const BXL = { full: 'Full exchange', partial: 'Partial exchange', tuition: 'Tuition only' };
  const bxDesc = (u) => !u.bx ? '' : (u.bx.type === 'full' ? 'Tuition, housing and meal plan paid to AUI.' : (u.bx.type === 'partial' ? u.bx.note : 'Tuition paid to AUI. Housing and food paid there.'));
  const eligible = (p) => !(p === 'Bilateral' && s.past === 'Yes, a bilateral exchange');
  const defProg = (u) => u.programs.find(eligible) || u.programs[0];
  const ctxProg = (u) => u.programs.find((p) => p === 'Bilateral' && eligible(p)) || defProg(u);
  const paidAUI = (u, i, p) => { if ((p || ctxProg(u)) !== 'Bilateral' || !u.bx) return false; if (u.bx.type === 'full') return i < 2; if (u.bx.type === 'partial') return i === 0 ? !!u.bx.housing : (i === 1 ? !!u.bx.food : false); return false; };
  const total = (u) => u.cost ? u.cost.reduce((a, b) => a + b, 0) : null;
  const costMeta = (u) => (u.sources || []).find((x) => x && x.kind === 'cost') || {};
  const part = (u, i, label) => paidAUI(u, i) ? null : (!u.cost ? 'Not known yet' : (costMeta(u).totalOnly ? 'Included in the total below' : money(u.cost[i]) + ' / month'));
  const abroad = (u, p) => u.cost ? u.cost.reduce((a, c, i) => a + (paidAUI(u, i, p) ? 0 : c), 0) : null;
  const tuition = (u, p) => p === 'Bilateral' ? (u.tier === '−' ? 'AUI tuition minus 20% (− tier)' : (u.tier === '=' ? 'Same as AUI tuition (= tier)' : (u.tier === '+' ? 'Higher than AUI tuition (+ tier)' : 'AUI tuition (tier: check with OIP)'))) : (p === 'ISEP' ? 'About your AUI tuition, paid at home' : 'Host university tuition (see its website)');
  const payAUI = (u, p) => p === 'Bilateral' && !u.bx ? 'Exchange type not set yet: ask OIP' : p === 'Bilateral' && u.bx ? (u.bx.type === 'full' ? 'Tuition, housing and meal plan' : (u.bx.type === 'partial' ? 'Tuition' + (u.bx.housing ? ' and housing' : '') + (u.bx.food ? ' and meal plan' : '') : 'Tuition only')) + ' · ' + tuition(u, p) : (p === 'ISEP' ? 'About your AUI tuition' : 'AUI fees during planned leave: ask OIP');
  const payThere = (u, p) => p === 'Bilateral' && !u.bx ? 'Ask OIP' : p === 'Bilateral' && u.bx ? (u.bx.type === 'full' ? 'Transport and personal expenses' : (u.bx.type === 'partial' ? (u.bx.food ? 'Transport and personal' : 'Food, transport and personal') : 'Housing, food, transport and personal')) : (p === 'PEL' ? 'Host tuition, housing, food, transport and personal' : 'Housing, food, transport and personal (depends on the ISEP school)');
  const money = (n) => Math.round(n).toLocaleString('en-US') + ' MAD';
  const AUI_TUITION = 50400, AUI_HOUSING = 5880, AUI_MEAL = 12100;
  const fmtMAD = (n) => n.toLocaleString('en-US') + ' MAD';
  const auiPart = (u) => { const p = ctxProg(u); if (p !== 'Bilateral' || !u.bx) return null; const tu = u.tier === '−' ? AUI_TUITION * 0.8 : (u.tier === '=' ? AUI_TUITION : null); return { tuition: tu, housing: paidAUI(u, 0) ? AUI_HOUSING : 0, meal: paidAUI(u, 1) ? AUI_MEAL : 0 }; };
  const semTotal = (u) => { const a = auiPart(u); if (!a || a.tuition === null || !u.cost) return null; return Math.round(a.tuition + a.housing + a.meal + abroad(u) * 5); };
  const go = (n) => () => { setJourney({ step: n }); setUI({ notifOpen: false }); };
  const setJ1 = (k) => (e) => setJourney({ [k]: e.target.value });
  const setU1 = (k) => (e) => setUI({ [k]: e.target.value });
  const catalog = data.catalog.map((c) => [c.code, c.title]);
  const titleOf = (c) => { const x = catalog.find((y) => y[0] === c); return x ? x[1] : c; };
  const PL = { Bilateral: 'Bilateral exchange', ISEP: 'ISEP', PEL: 'Planned leave (PEL)' };
  const ST = { pending: ['Waiting for OIP approval', '#FFF4D6', '#7A4E00'], approved: ['Approved by OIP for planned leave', '#DCEFE2', '#1E4D36'], rejected: ['Not approved by OIP', '#FBE2E0', '#8A1C14'], isep: ['Your ISEP choice', '#E6F0EA', '#1E4D36'] };
  const look = { waiting: ['Waiting for decision', '#FFF4D6', '#7A4E00'], approved: ['Approved', '#DCEFE2', '#1E4D36'], rejected: ['Rejected', '#FBE2E0', '#8A1C14'] };
  const isStudent = role === 'student', isCoord = role === 'coord', isOip = role === 'oip';
  const ch = isStudent && s.chosen ? uni(s.chosen) : null;
  const prog = ch ? (ch.programs.indexOf(s.prog) >= 0 ? s.prog : defProg(ch)) : '';
  const apprOf = (u, c) => u ? u.approved.find((a) => a[0] === c) : null;

  const labels = ['Welcome and profile', 'Discover universities', 'Compare universities', 'AI course matching', 'Review and approval', 'Application roadmap', 'My exchange dashboard'];
  const titles = [['Welcome and profile', 'Tell us about you so we can suggest the right places.'], ['Discover universities', 'Shortlist the places that fit you.'], ['Compare universities', 'Your shortlist, side by side.'], ['AI course matching', 'Different courses, shared possibilities. Matches here are suggestions, not official approvals.'], ['Review and approval', 'Send matches to your school coordinator and follow their decision.'], ['Application roadmap', 'Your deadlines and documents, made for your university.'], ['My exchange dashboard', 'Everything about your exchange in one place.']];
  const nextLabels = ['Save and discover universities', 'Compare my shortlist', 'Match my courses', 'Review my matches', 'Build my roadmap', 'View my dashboard', ''];

  /* ---------- coordinator requests ---------- */
  const allReq = data.review.map((r) => ({
    id: r.id, student: r.student, code: r.code, title: r.title, uni: r.uni, partner: r.partner, score: (r.ai_score ?? '?') + '%', byStudent: r.ai_source === 'student',
    aiLine: r.ai_source === 'student' ? (r.ai_reasoning || 'Proposed by the student.') + ' Check the partner course link before deciding.' : `AI suggestion (${(r.ai_score ?? '?')}% match): ${r.ai_reasoning || ''}`,
    why: r.ai_reasoning || '', status: r.status, comment: r.reviewer_comment,
    auiSyllabus: `${r.aui_syllabus} (${Number(r.aui_credits)} credits)`, hostSyllabus: `${r.host_code ? r.host_code + ': ' : ''}${r.host_syllabus}${r.host_credits ? ` (${Number(r.host_credits)} credits)` : ''}${r.host_source ? ` Source: ${r.host_source}` : ''}`,
  }));
  const decideOn = async (r, status) => {
    try {
      await api(`/equivalences/${r.id}`, { method: 'PATCH', body: { status, comment: ui.comment } });
      setUI({ comment: '' });
      await refresh('review');
    } catch (e) { fail(e); }
  };

  /* ---------- OIP ---------- */
  const pendingQ = data.oipQ.filter((q) => q.status === 'escalated').length;
  const uniReqs = data.uniReqs;

  /* ---------- nav ---------- */
  let navItems, navLabel;
  if (isStudent) {
    navLabel = 'YOUR EXCHANGE JOURNEY';
    navItems = labels.map((l, i) => { const n = i + 1; const a = n === s.step; const d = n < s.step; return { label: l, num: d ? '✓' : '0' + n, bg: a ? '#E6F0EA' : 'transparent', fg: a ? '#1E4D36' : '#3C4043', fw: a ? '600' : '400', cbg: a ? '#1E4D36' : (d ? '#E6F0EA' : '#FFFFFF'), cfg: a ? '#FFFFFF' : '#1E4D36', cbd: (a || d) ? '#1E4D36' : '#D6D6D0', pick: go(n) }; });
  } else {
    const items = isCoord
      ? [['pending', 'Course requests', String(allReq.filter((r) => r.status === 'waiting').length)], ['decided', 'Decided', String(allReq.filter((r) => r.status !== 'waiting').length)], ['courses', 'AUI courses', String(data.catalog.filter((c) => c.school === user.school).length)]]
      : [['questions', 'Student questions', String(pendingQ)], ['students', 'Student progress', String(data.students.length)], ['requests', 'New university requests', String(uniReqs.filter((x) => x.status === 'pending').length)], ['partners', 'Partner universities', String(data.partners.length)], ['staff', 'Staff accounts', String(data.staff.length)]];
    const cur = isCoord ? s.coordTab : s.oipTab;
    navLabel = isCoord ? 'SCHOOL COORDINATOR' : 'OIP STAFF';
    navItems = items.map((it) => { const a = it[0] === cur; return { label: it[1], num: it[2], bg: a ? '#E6F0EA' : 'transparent', fg: a ? '#1E4D36' : '#3C4043', fw: a ? '600' : '400', cbg: a ? '#1E4D36' : '#FFFFFF', cfg: a ? '#FFFFFF' : '#1E4D36', cbd: a ? '#1E4D36' : '#D6D6D0', pick: () => { setUI(isCoord ? { coordTab: it[0], sel: '', comment: '' } : { oipTab: it[0], editing: null, editor: null }); if (it[0] === 'students') refresh('students').catch(() => {}); } }; });
  }

  let title, subtitle;
  if (isStudent) { title = titles[s.step - 1][0]; subtitle = titles[s.step - 1][1]; }
  else if (isCoord && s.coordTab === 'courses') { title = 'AUI courses'; subtitle = SCHOOL_NAMES[user.school] + ' · Course descriptions the AI compares with partner courses.'; }
  else if (isCoord) { title = s.coordTab === 'pending' ? 'Course requests' : 'Decided requests'; subtitle = (SCHOOL_NAMES[user.school] || 'Your school') + ' · The AI compared the syllabi. You make the official decision.'; }
  else if (s.oipTab === 'students') { title = 'Student progress'; subtitle = 'Where each student is in their exchange journey.'; }
  else if (s.oipTab === 'staff') { title = 'Staff accounts'; subtitle = 'School coordinators and OIP staff who can log in to AUIBridge.'; }
  else if (s.oipTab === 'requests') { title = 'New university requests'; subtitle = 'Students asking to go on planned leave to a university that is not on the approved list yet.'; }
  else { title = s.oipTab === 'questions' ? 'Student questions' : 'Partner universities'; subtitle = s.oipTab === 'questions' ? 'Questions the AI could not answer. Your answer goes to the student.' : 'Universities, deadlines, documents and course lists students see.'; }

  /* ---------- discover ---------- */
  const q2 = (s.uSearch || '').trim().toLowerCase();
  const g = parseFloat(s.gpa); const b = parseFloat(s.budget);
  const filtered = U.filter((u) => (!q2 || (u.name + ' ' + u.city + ' ' + u.country).toLowerCase().indexOf(q2) >= 0) && (s.fRegion === 'All regions' || u.custom || u.region === s.fRegion) && (s.fProg === 'All' || u.programs.indexOf(s.fProg) >= 0) && (!s.budgetOnly || isNaN(b) || !u.cost || abroad(u) <= b) && (isNaN(g) || u.gpa === null || u.gpa <= g));
  const saved = s.saved || {};
  const savedU = U.filter((u) => saved[u.id]);
  const toggleSave = (u) => () => setJourney((st) => ({ saved: { ...st.saved, [u.id]: !st.saved[u.id] } }));

  /* ---------- compare ---------- */
  const n = savedU.length;
  const cmpCols = '180px repeat(' + Math.max(n, 1) + ', minmax(180px, 1fr))';
  const cell = (v, strong) => ({ v, fw: strong ? '700' : '400', fs: strong ? '24px' : '15px', c: strong ? '#1E4D36' : '#1A1A1A' });
  const rowDefs = [
    ['Academic focus', (u) => cell(u.focus)], ['Programs', (u) => cell(u.programs.map((p) => PL[p]).join(' · '))], ['Bilateral exchange type', (u) => cell(u.bx ? BXL[u.bx.type] + ': ' + bxDesc(u) : (u.programs.includes('Bilateral') ? 'Not set yet (ask OIP)' : 'No bilateral agreement'))], ['You pay AUI', (u) => cell(payAUI(u, ctxProg(u)))], ['You pay there', (u) => cell(payThere(u, ctxProg(u)))], ['Tuition', (u) => cell(u.programs.map((p) => PL[p] + ': ' + tuition(u, p)).join(' / '))], ['Courses approved before', (u) => cell(u.approved.length ? u.approved.length + (u.approved.length === 1 ? ' course' : ' courses') : 'None yet')], ['Teaching language', (u) => cell(u.lang)], ['Minimum GPA', (u) => cell(u.gpa === null ? 'Not set yet' : u.gpa.toFixed(1))],
    ['Housing', (u) => cell(paidAUI(u, 0) ? 'Paid to AUI (' + fmtMAD(AUI_HOUSING) + ')' : part(u, 0))], ['Food', (u) => cell(paidAUI(u, 1) ? 'Paid to AUI (' + fmtMAD(AUI_MEAL) + ')' : part(u, 1))], ['Transport', (u) => cell(part(u, 2))], ['Personal expenses', (u) => cell(part(u, 3))],
    ['Estimated monthly cost abroad', (u) => cell(u.cost ? money(abroad(u)) : 'Not known yet', true), '#F0F6F2'], ['Estimated 5-month cost abroad', (u) => cell(u.cost ? money(abroad(u) * 5) : 'Not known yet')],
    ['Where the cost figures come from', (u) => cell(costMeta(u).note || 'Not known yet')],
    ['Paid to AUI: tuition (per semester)', (u) => { const a = auiPart(u); return cell(!a ? (ctxProg(u) === 'PEL' ? 'Host tuition instead (see its website)' : 'Not through AUI') : (a.tuition === null ? (u.tier === '+' ? 'Above AUI tuition (+ tier): ask OIP' : 'AUI tuition, tier unknown: ask OIP') : fmtMAD(a.tuition))); }],
    ['Paid to AUI: housing', (u) => { const a = auiPart(u); return cell(a && a.housing ? fmtMAD(a.housing) : 'Not through AUI'); }],
    ['Paid to AUI: meal plan', (u) => { const a = auiPart(u); return cell(a && a.meal ? fmtMAD(a.meal) : 'Not through AUI'); }],
    ['Total for the semester (about)', (u) => { const v = semTotal(u); return cell(v === null ? 'Not enough information yet' : '≈ ' + money(v), v !== null); }, '#F0F6F2'],
  ];

  /* ---------- matching ---------- */
  const wish = s.wish || [];
  const q = (s.query || '').trim().toLowerCase();
  const addWish = (c) => setJourney((st) => st.wish.indexOf(c) < 0 ? { wish: st.wish.concat([c]), phase: 'edit', results: [] } : {});
  const sugs = q ? catalog.filter((c) => c[0].toLowerCase().indexOf(q) >= 0 || c[1].toLowerCase().indexOf(q) >= 0).slice(0, 5) : [];
  const f = (s.afilter || '').trim().toLowerCase();
  const approvedRows = ch ? ch.approved.filter((a) => !f || (a[0] + ' ' + titleOf(a[0])).toLowerCase().indexOf(f) >= 0).map((a) => { const inW = wish.indexOf(a[0]) >= 0; return { code: a[0], title: titleOf(a[0]), partner: a[1], by: a[2], when: a[3], btn: inW ? 'Added' : 'Add', bbg: inW ? '#E6F0EA' : '#FFFFFF', bfg: '#1E4D36', add: () => addWish(a[0]) }; }) : [];
  const LOOK_RES = {
    ok: (r) => ({ label: 'Previously approved', bg: '#DCEFE2', fg: '#1E4D36' }),
    unknown: () => ({ label: "Can't compare", bg: '#FFF4D6', fg: '#7A4E00' }),
    ai: (r) => ({ label: 'AI suggestion · ' + r.score + '% match', bg: '#FFF4D6', fg: '#7A4E00' }),
    none: () => ({ label: 'No match', bg: '#FBE2E0', fg: '#8A1C14' }),
  };
  const NEXT = {
    unknown: (u) => `Next step: find a similar course on ${u}'s website and propose it to your coordinator in Review and approval.`,
    none: (u) => `Next step: if you know a course at ${u} that covers this, propose it to your coordinator in Review and approval. Otherwise take this course at AUI.`,
  };
  const results = ch && s.phase === 'done' ? (s.results || []).map((r) => ({ ...r, ...LOOK_RES[r.kind](r), why: r.reasoning || '', next: NEXT[r.kind] ? NEXT[r.kind](ch.name) : '', hasNext: !!NEXT[r.kind] })) : [];
  const runMatching = async () => {
    if (!ch) return;
    setUI({ matching: true, error: '' });
    try {
      const res = await api('/match', { method: 'POST', body: { university: ch.id, codes: wish } });
      setJourney({ phase: 'done', results: res });
    } catch (e) { fail(e); } finally { setUI({ matching: false }); }
  };
  const reqFor = (code) => data.myReqs.find((r) => r.code === code && r.university === s.chosen);
  const reviewRows = results.map((r) => {
    if (r.kind === 'ok') return { ...r, status: 'Approved before', bg: '#DCEFE2', fg: '#1E4D36', canSend: false };
    const req = reqFor(r.code);
    if (r.kind !== 'ai') {
      if (req) {
        const L2 = look[req.status];
        return { ...r, partner: 'You proposed: ' + req.partner, status: L2[0], bg: L2[1], fg: L2[2], canSend: false, comment: req.reviewer_comment || '', hasComment: !!req.reviewer_comment, canPropose: req.status === 'rejected', propOpen: ui.propFor === r.code, openProp: () => setUI({ propFor: r.code, propErr: '' }) };
      }
      return { ...r, status: r.label, canSend: false, canPropose: true, propOpen: ui.propFor === r.code, openProp: () => setUI({ propFor: r.code, propErr: '' }),
        partner: r.kind === 'unknown' ? 'No course list for this university yet' : 'No similar course found', hint: 'Found a course on the university website that covers the same topics? Propose it and your coordinator will decide.' };
    }
    const L = req ? look[req.status] : ['Not sent yet', '#F0F0EC', '#3C4043'];
    return {
      ...r, status: L[0], bg: L[1], fg: L[2], canSend: !req, comment: req?.reviewer_comment || '', hasComment: !!req?.reviewer_comment,
      send: async () => {
        try {
          await api('/equivalences', { method: 'POST', body: { hostCourseId: r.hostCourseId, code: r.code, score: r.score, reasoning: r.reasoning } });
          await refresh('myReqs');
        } catch (e) { fail(e); }
      },
    };
  });
  const setProp = (k) => (e) => setUI((u) => ({ prop: { ...u.prop, [k]: e.target.value } }));
  const submitProp = async (code) => {
    setUI({ propBusy: true, propErr: '' });
    try {
      await api('/equivalences/propose', { method: 'POST', body: { ...ui.prop, code, university: s.chosen } });
      setUI({ propFor: null, prop: { title: '', hostCode: '', credits: '', link: '', description: '', note: '' } });
      await refresh('myReqs');
    } catch (e) { setUI({ propErr: e.message }); } finally { setUI({ propBusy: false }); }
  };
  const officiallyApproved = reviewRows.filter((r) => r.status === 'Approved before' || r.status === 'Approved').length;

  /* ---------- roadmap: documents ---------- */
  const docsFor = (u, pg) => {
    const country = u ? u.country : '';
    return [
      ['passport', 'Passport (valid after your return)', u ? u.name : '', 'Passport office. Check your expiry date first.', 'A few weeks', 'Many universities want it valid 6 months after you come back.'],
      ['photos', 'Passport photos', 'University and embassy', 'Any photo studio', '1 day', 'Ask for the size the embassy needs.'],
      ['transcript', 'Official transcript in English', u ? u.name : '', "AUI Registrar's Office", 'A few days', 'Ask for a sealed copy if they want it by mail.'],
      pg === 'ISEP' ? ['isepapp', 'ISEP application', 'ISEP', 'Online on the ISEP website, after OIP approves you', 'A few weeks', 'You list several ISEP universities and ISEP places you in one.'] : (pg === 'PEL' ? ['pelform', 'Planned leave approval from AUI', 'AUI', 'AUI Registrar and OIP', 'A few days', 'Get it before you accept the offer, so your credits can transfer.'] : ['nomination', 'Nomination letter', u ? u.name : '', 'AUI OIP sends it for you', 'Automatic', 'Nothing to do. Check OIP sent it before the deadline.']),
      pg === 'PEL' ? ['tuitionpay', 'Proof of tuition payment', u ? u.name : '', 'Pay the host university directly', 'A few days', 'Planned leave students pay the host tuition, not AUI tuition.'] : null,
      ['agreement', 'Learning agreement', 'University and AUI', 'Made from your approved courses in step 05, then signed', 'Depends on your coordinator', 'Finish review and approval first.'],
      ['funds', 'Bank statement (proof of funds)', 'Embassy of ' + country, "Your or your parents' bank", 'A few days', 'The embassy sets a minimum amount. Check its website.'],
      ['insurance', 'Health insurance', u ? u.name : '', 'An insurance company, or the plan the university offers', 'A few days', 'Check if the university makes you buy its own plan.'],
      ['visa', 'Student visa for ' + country, 'Embassy of ' + country, 'The embassy or consulate in Rabat, after your admission letter', 'A few weeks', 'You need the admission letter, passport, photos and bank statement first.'],
      // Documents this university asks for, added by OIP
      ...((u && u.documents) || []).map((name, i) => ['u' + i, name, u.name, 'See ' + u.name + "'s exchange page", 'Check the website', 'Asked by ' + u.name + '.']),
    ].filter((d) => d);
  };
  const docsF = docsFor(ch, prog);
  const done = s.done || {};
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const sem = s.sem || 'Fall 2027';
  const isSpring = sem.indexOf('Spring') === 0;
  const Y = parseInt(sem.slice(-4), 10);
  const baseY = isSpring ? Y - 1 : Y;
  const today = new Date();
  const datedFor = (raw) => raw.map((d) => { const dt = new Date(baseY + d[2], d[0] - 1, d[1]); const days = Math.round((dt - today) / 86400000); return { t: dt.getTime(), date: MON[d[0] - 1] + ' ' + d[1] + ', ' + (baseY + d[2]), name: d[3], source: d[4], dc: days < 0 ? '#8A1C14' : (days < 45 ? '#7A4E00' : '#1A1A1A'), when: days < 0 ? 'Passed' : (days === 0 ? 'Today' : 'In ' + days + ' days') }; }).sort((a, b) => a.t - b.t);
  let deadlines = [];
  if (ch) {
    const isepDl = isSpring ? [[9, 15, 0, 'ISEP priority placement deadline', 'ISEP (as listed by its member universities)']] : [[3, 1, 0, 'ISEP priority placement deadline', 'ISEP (as listed by its member universities)']];
    const raw = prog === 'ISEP' ? isepDl : (ch.dl ? ch.dl[isSpring ? 'spring' : 'fall'] : []);
    const undated = [
      { date: 'Ask OIP', name: prog === 'PEL' ? 'Planned leave approval at AUI' : 'AUI internal application for ' + PL[prog], source: 'AUI OIP (internal deadline not published online)', dc: '#7A4E00', when: 'Before the first date below' },
      { date: 'After admission', name: 'Student visa for ' + ch.country, source: 'Embassy of ' + ch.country + ' in Rabat', dc: '#1A1A1A', when: 'Apply as soon as your admission letter arrives' },
    ];
    if (!ch.dl && prog !== 'ISEP') undated.push({ date: 'Check website', name: 'Application deadline at ' + ch.name, source: ch.link || ch.url || 'University website', dc: '#7A4E00', when: 'Not in our data yet' });
    deadlines = undated.concat(datedFor(raw));
  }
  const nDone = docsF.filter((d) => done[d[0]]).length;
  const docPct = Math.round((nDone / docsF.length) * 100) + '%';

  /* ---------- assistant ---------- */
  const msgs = [{ who: 'ai', text: `Hi ${s.name || user.name}. I can help with universities, courses, documents and deadlines.` }];
  for (const qq of data.questions) {
    msgs.push({ who: 'me', text: qq.text });
    msgs.push({ who: qq.status === 'answered_by_ai' ? 'ai' : 'warn', text: qq.ai_answer });
    if (qq.oip_answer) msgs.push({ who: 'oip', text: 'OIP answered "' + qq.text + '": ' + qq.oip_answer });
  }
  if (s.asking) msgs.push({ who: 'ai', text: 'Thinking…' });
  const ask = async (text) => {
    const t = text.trim();
    if (!t || ui.asking) return;
    setUI({ draftMsg: '', asking: true });
    try {
      await api('/questions/ask', { method: 'POST', body: { text: t } });
      await refresh('questions');
    } catch (e) { fail(e); } finally { setUI({ asking: false }); }
  };

  /* ---------- coordinator selection ---------- */
  const inTab = (r) => s.coordTab === 'pending' ? r.status === 'waiting' : r.status !== 'waiting';
  const sel = allReq.find((r) => r.id === s.sel && inTab(r)) || allReq.filter(inTab)[0];
  const reqList = allReq.filter(inTab).map((r) => ({ ...r, statusLabel: look[r.status][0], sbg: look[r.status][1], sfg: look[r.status][2], rowBg: sel && r.id === sel.id ? '#F0F6F2' : '#FFFFFF', pick: () => setUI({ sel: r.id, comment: '' }) }));

  /* ---------- notifications ---------- */
  const unread = data.notifs.filter((x) => !x.seen).length;

  /* ---------- partners (OIP) ---------- */
  const nextDeadline = (p) => {
    if (!p.deadlines) return 'Not in AUIBridge yet';
    const all = datedFor(p.deadlines.fall).concat(datedFor(p.deadlines.spring)).filter((d) => d.t >= today.getTime());
    return all.length ? all[0].date : 'Check website';
  };

  return {
    loading: false,
    error: ui.error, clearError: () => setUI({ error: '' }),
    role, logout,
    isStudent, isCoord, isOip,
    navLabel, navItems, title, subtitle,
    userInitial: (isStudent ? (s.name || user.name) : user.name.replace('Dr. ', '')).charAt(0).toUpperCase(),
    school: user.school,
    userName: isStudent ? (s.name || user.name) : user.name,
    userRole: isStudent ? 'Student' : (user.title || (isCoord ? 'School coordinator' : 'OIP staff')),
    hasUnread: unread > 0, unread: String(unread),
    toggleNotif: () => {
      const open = !ui.notifOpen;
      setUI({ notifOpen: open });
      if (open && unread) api('/notifications/seen', { method: 'POST' }).then(() => setData((d) => ({ ...d, notifs: d.notifs.map((x) => ({ ...x, seen: true })) }))).catch(() => {});
    },
    notifOpen: isStudent && s.notifOpen, notifs: data.notifs.map((x) => ({ text: x.text })), noNotifs: data.notifs.length === 0,
    sem, segs: labels.map((_, i) => ({ c: i < s.step ? '#1E4D36' : '#DADAD4' })),
    s1: isStudent && s.step === 1, s2: isStudent && s.step === 2, s3: isStudent && s.step === 3, s4: isStudent && s.step === 4, s5: isStudent && s.step === 5, s6: isStudent && s.step === 6, s7: isStudent && s.step === 7,
    hasBack: s.step > 1, noBack: s.step === 1, back: go(s.step - 1), hasNext: s.step < 7, next: go(s.step + 1), nextLabel: nextLabels[s.step - 1],
    goDiscover: go(2), goCompare: go(3), goMatch: go(4), goReview: go(5), goRoadmap: go(6),
    name: s.name, onName: setJ1('name'), onSem: setJ1('sem'), pRegion: s.pRegion, onPRegion: (e) => { setJourney({ pRegion: e.target.value }); setUI({ fRegion: e.target.value === 'Anywhere' ? 'All regions' : e.target.value }); },
    gpa: s.gpa, onGpa: setJ1('gpa'), budget: s.budget, onBudget: setJ1('budget'),
    focus: ['Study: courses for my degree', 'Discovery: culture and travel', 'Career: internships and network', 'Learn a language'].map((o) => { const on = (s.focus || []).indexOf(o) >= 0; return { label: o, bg: on ? '#1E4D36' : '#FFFFFF', fg: on ? '#FFFFFF' : '#1A1A1A', bd: on ? '#1E4D36' : '#D6D6D0', pick: () => setJourney((st) => ({ focus: on ? st.focus.filter((x) => x !== o) : st.focus.concat([o]) })) }; }),
    uniCount: String(U.filter((u) => !u.custom).length), uSearch: s.uSearch, onUSearch: setU1('uSearch'), fRegion: s.fRegion, onFRegion: setU1('fRegion'),
    budgetOnly: s.budgetOnly, onBudgetOnly: () => setUI((u) => ({ budgetOnly: !u.budgetOnly })),
    gpaNote: isNaN(g) ? '' : 'Showing universities accepting GPA ' + s.gpa,
    uniCards: filtered.map((u) => { const on = !!saved[u.id]; return { name: u.name, initials: u.initials, city: u.city, country: u.country, region: u.region, lang: u.lang, gpa: u.gpa === null ? '[x.x]' : u.gpa.toFixed(1), tile: u.tile, totalText: u.cost ? money(abroad(u)) : 'Cost not known yet', perMonth: u.cost ? (abroad(u) < total(u) ? ' / month abroad · rest paid to AUI' : ' / month · illustrative') : '', hasBx: !!u.bx, bxText: u.bx ? BXL[u.bx.type] + ': ' + bxDesc(u) : '', hasStatus: !!u.custom, statusLabel: u.custom ? ST[u.status][0] : '', stbg: u.custom ? ST[u.status][1] : '', stfg: u.custom ? ST[u.status][2] : '', approvedText: u.custom ? 'Course catalog link added' : u.approved.length ? u.approved.length + (u.approved.length === 1 ? ' course approved before' : ' courses approved before') : 'No courses approved yet', url: u.url, urlLabel: u.custom ? 'Course catalog' : 'Official website', progs: u.programs.map((p) => ({ label: eligible(p) ? PL[p] : PL[p] + ' · check with OIP', bg: eligible(p) ? '#E6F0EA' : '#FFF4D6', fg: eligible(p) ? '#1E4D36' : '#7A4E00' })), heartFill: on ? '#1E4D36' : 'none', heartLabel: on ? 'Remove from shortlist' : 'Add to shortlist', saveLabel: on ? '✓ Shortlisted' : 'Shortlist', sbg: on ? '#E6F0EA' : '#FFFFFF', sfg: '#1E4D36', toggle: toggleSave(u), view: () => setJourney((st) => ({ chosen: u.id, prog: defProg(u), step: 4, phase: 'edit', results: [], saved: { ...st.saved, [u.id]: true } })) }; }),
    noUnis: filtered.length === 0,
    noSaved: n === 0, hasSaved: n > 0, cmpCols,
    cmpHead: savedU.map((u) => { const c = s.chosen === u.id; return { name: u.name, url: u.url, initials: u.initials, tile: u.tile, city: u.city, country: u.country, remove: toggleSave(u), choose: () => setJourney({ chosen: u.id, prog: defProg(u), phase: 'edit', results: [] }), chooseLabel: c ? '✓ Your destination' : 'Choose this destination', cbg: c ? '#E6F0EA' : '#1E4D36', cfg: c ? '#1E4D36' : '#FFFFFF' }; }),
    cmpRows: rowDefs.map((r) => ({ label: r[0], cols: cmpCols, bg: r[2] || '#FFFFFF', cells: savedU.map(r[1]) })),
    chosen: s.chosen, chosenName: ch ? ch.name : 'No destination selected', chosenCountry: ch ? ch.country : '',
    onChosen: (e) => { const u = uni(e.target.value); setJourney({ chosen: e.target.value, prog: u ? defProg(u) : '', phase: 'edit', results: [] }); },
    destOptions: (savedU.length ? savedU : U).map((u) => ({ id: u.id, name: u.name })),
    noChosen: !ch, hasChosen: !!ch,
    addIsep: () => setUI({ addOpen: true, addProg: 'ISEP', fErr: '' }), addPel: () => setUI({ addOpen: true, addProg: 'PEL', fErr: '' }),
    addBtn: s.addProg === 'PEL' ? 'Send to OIP for approval' : 'Add my ISEP choice',
    chPending: !!ch && !!ch.custom && ch.status === 'pending', chRejected: !!ch && !!ch.custom && ch.status === 'rejected',
    addOpen: s.addOpen, addIsPel: s.addProg === 'PEL', addTitle: s.addProg === 'PEL' ? 'Add a university for planned leave' : 'Add your ISEP choice',
    addNote: s.addProg === 'PEL' ? 'OIP checks every new university before you can count on it. You can still prepare your course list while you wait.' : 'Pick your university on the ISEP website first, then add it here so we can match your courses and build your roadmap.',
    fName: s.fName, fCity: s.fCity, fCountry: s.fCountry, fLink: s.fLink, fReason: s.fReason, fErr: s.fErr, hasErr: !!s.fErr,
    onFName: setU1('fName'), onFCity: setU1('fCity'), onFCountry: setU1('fCountry'), onFLink: setU1('fLink'), onFReason: setU1('fReason'),
    cancelAdd: () => setUI({ addOpen: false, fErr: '' }),
    submitAdd: async () => {
      if (!ui.fName.trim() || !ui.fLink.trim()) { setUI({ fErr: 'Add the university name and a link to its course catalog or syllabi.' }); return; }
      try {
        const r = await api('/universities/custom', { method: 'POST', body: { program: ui.addProg, name: ui.fName, city: ui.fCity, country: ui.fCountry, link: ui.fLink, reason: ui.fReason } });
        setData((d) => ({ ...d, unis: r.universities }));
        setJourney((st) => ({ saved: { ...st.saved, [r.id]: true } }));
        setUI({ addOpen: false, fName: '', fCity: '', fCountry: '', fLink: '', fReason: '', fErr: '' });
      } catch (e) { setUI({ fErr: e.message }); }
    },
    oipR: s.oipTab === 'requests',
    uniReqs: uniReqs.map((x) => ({
      student: x.student, name: x.name, place: (x.city || '[city]') + ', ' + (x.country || '[country]'), link: x.link, reason: x.reason || 'No reason given.',
      statusLabel: ST[x.status][0], sbg: ST[x.status][1], sfg: ST[x.status][2], pending: x.status === 'pending',
      approve: async () => { try { await api(`/oip/university-requests/${x.id}`, { method: 'PATCH', body: { status: 'approved' } }); await refresh('uniReqs'); } catch (e) { fail(e); } },
      reject: async () => { try { await api(`/oip/university-requests/${x.id}`, { method: 'PATCH', body: { status: 'rejected' } }); await refresh('uniReqs'); } catch (e) { fail(e); } },
    })),
    noUniReqs: uniReqs.length === 0,
    prog, progName: prog ? PL[prog] : '', onProg: setJ1('prog'),
    progOptions: ch ? ch.programs.map((p) => ({ id: p, name: PL[p] + (eligible(p) ? '' : ' (check with OIP)') })) : [],
    past: s.past, onPast: setJ1('past'), fProg: s.fProg, onFProg: setU1('fProg'),
    pastNote: isStudent && s.past !== 'No',
    pastText: s.past === 'Yes, a bilateral exchange' ? 'You already went on a bilateral exchange, so a second one may not be allowed. Bilateral spots are marked "check with OIP". ISEP and planned leave are still open to you.' : 'You already went through ISEP. Check with OIP if you can use it again.',
    dashProg: prog ? ' · ' + PL[prog] : '',
    query: s.query, onQuery: setU1('query'),
    sugs: sugs.map((c) => ({ code: c[0], title: c[1], isApproved: !!apprOf(ch, c[0]), add: () => { addWish(c[0]); setUI({ query: '' }); } })),
    hasSug: sugs.length > 0, noSug: q.length > 0 && sugs.length === 0,
    wishList: wish.map((c) => ({ code: c, title: titleOf(c), remove: () => setJourney((st) => ({ wish: st.wish.filter((x) => x !== c), phase: 'edit', results: [] })) })),
    wishEmpty: wish.length === 0, wishCount: String(wish.length),
    tabs: [['match', 'AI matching'], ['approved', 'Previously approved' + (ch ? ' (' + ch.approved.length + ')' : '')]].map((t) => { const on = s.tab === t[0]; return { label: t[1], fg: on ? '#1E4D36' : '#5F6368', fw: on ? '600' : '400', line: on ? '#1E4D36' : 'transparent', pick: () => setUI({ tab: t[0] }) }; }),
    tabMatch: s.tab === 'match', tabApproved: s.tab === 'approved',
    afilter: s.afilter, onFilter: setU1('afilter'),
    approvedRows, hasApproved: approvedRows.length > 0, noApproved: approvedRows.length === 0,
    phaseEdit: s.phase === 'edit', phasePlan: s.phase === 'plan', phaseDone: s.phase === 'done',
    plan: () => { if (wish.length) setJourney({ phase: 'plan' }); },
    run: runMatching, matching: s.matching, runLabel: s.matching ? 'Comparing syllabi…' : 'Run matching',
    reset: () => setJourney({ phase: 'edit', results: [] }),
    results,
    prop: ui.prop, propErr: ui.propErr, propBusy: ui.propBusy, setProp, submitProp, closeProp: () => setUI({ propFor: null, propErr: '' }),
    reviewRows, reviewEmpty: reviewRows.length === 0, hasReview: reviewRows.length > 0,
    deadlines,
    docs: docsF.map((d) => { const dn = !!done[d[0]]; const op = s.openDoc === d[0]; return { cid: 'jd-' + d[0], name: d[1], from: d[2], where: d[3], time: d[4], tip: d[5], done: dn, strike: dn ? 'line-through' : 'none', color: dn ? '#6B6B6B' : '#1A1A1A', isOpen: op, btn: op ? 'Hide' : 'Details', toggle: () => setJourney((st) => ({ done: { ...st.done, [d[0]]: !dn } })), open: () => setUI({ openDoc: op ? null : d[0] }) }; }),
    docCount: nDone + ' of ' + docsF.length + ' done', docPct,
    dashHeadline: ch ? "You're going to " + ch.name + ' through ' + PL[prog] + ', ' + (s.name || user.name.split(' ')[0]) : 'Where will you go next, ' + (s.name || user.name.split(' ')[0]) + '?',
    approvedSummary: officiallyApproved + ' / ' + wish.length, monthly: ch ? (ch.cost ? money(abroad(ch, prog)) : 'Not known yet') : 'Not chosen',
    todo: [
      { text: ch ? 'Destination: ' + ch.name : 'Choose your destination', go: go(3) },
      { text: officiallyApproved + ' of ' + wish.length + ' courses approved. Check the ones still waiting.', go: go(5) },
      { text: nDone + ' of ' + docsF.length + ' documents done. Next deadline: learning agreement.', go: go(6) },
    ],
    reqList, reqEmpty: reqList.length === 0,
    hasSel: !!sel, sel: sel ? { ...sel, statusLabel: look[sel.status][0], sbg: look[sel.status][1], sfg: look[sel.status][2] } : {},
    selPending: !!sel && sel.status === 'waiting', selDecided: !!sel && sel.status !== 'waiting',
    comment: ui.comment, onComment: setU1('comment'),
    approve: () => { if (sel) { decideOn(sel, 'approved'); setUI({ sel: sel.id }); } },
    reject: () => { if (sel) { decideOn(sel, 'rejected'); setUI({ sel: sel.id }); } },
    undo: () => { if (sel) decideOn(sel, 'waiting'); },
    oipQ: s.oipTab === 'questions', oipP: s.oipTab === 'partners',
    questions: data.oipQ.map((qq) => ({
      q: qq.text, who: qq.student_name + ' · ' + (qq.context || 'no university yet'), answer: qq.oip_answer, answered: !!qq.oip_answer, open: !qq.oip_answer,
      tid: 't-' + qq.id, draft: ui.drafts[qq.id] || '', teach: ui.teach[qq.id] !== false,
      onDraft: (e) => setUI((u) => ({ drafts: { ...u.drafts, [qq.id]: e.target.value } })),
      onTeach: () => setUI((u) => ({ teach: { ...u.teach, [qq.id]: u.teach[qq.id] === false } })),
      send: async () => {
        const a = (ui.drafts[qq.id] || '').trim();
        if (!a) return;
        try { await api(`/questions/${qq.id}`, { method: 'PATCH', body: { answer: a, teach: ui.teach[qq.id] !== false } }); await refresh('oipQ'); } catch (e) { fail(e); }
      },
    })),
    noQuestions: data.oipQ.length === 0,
    partners: data.partners.map((p) => {
      const missing = !p.deadlines || p.course_count === 0;
      const st = p.needs_review ? ['Needs checking', '#FFF4D6', '#7A4E00'] : (missing ? [!p.deadlines ? 'Deadlines missing' : 'Course list missing', '#FBE2E0', '#8A1C14'] : ['Up to date', '#DCEFE2', '#1E4D36']);
      const pu = U.find((u) => u.id === p.slug);
      return {
        name: p.name, url: p.url, city: p.city, country: p.country, progText: p.programs.map((x) => PL[x]).join(', '),
        deadline: nextDeadline(p), docs: String(pu ? docsFor(pu, pu.programs[0]).length : 8) + ' · ' + p.course_count + ' courses', status: st[0], sbg: st[1], sfg: st[2],
        canConfirm: p.needs_review,
        confirm: async () => { try { await api(`/oip/partners/${p.id}/confirm`, { method: 'PATCH' }); await refresh('partners'); } catch (e) { fail(e); } },
        edit: async () => { try { const u = await api(`/oip/universities/${p.id}`); setUI({ editor: toEditorState(u), editorErr: '', aiNote: '' }); const m = document.querySelector('main'); if (m) m.scrollTop = 0; } catch (e) { fail(e); } },
      };
    }),
    /* ---------- profile ---------- */
    major: s.major || '', onMajor: setJ1('major'), year: s.year || 'Junior · Year 3', onYear: setJ1('year'),
    majorLabel: s.major || 'Major not chosen yet',
    majorGroups: Object.keys(MAJORS).map((k) => ({ school: k, label: SCHOOL_NAMES[k], majors: MAJORS[k] })),

    /* ---------- OIP: university editor ---------- */
    editing: !!ui.editor, editor: ui.editor,
    setEditor: (patch) => setUi((u) => ({ ...u, editor: { ...u.editor, ...patch } })),
    addUniversity: () => setUI({ editor: toEditorState(null), editorErr: '', aiNote: '' }),
    cancelEditor: () => setUI({ editor: null, editorErr: '', aiNote: '' }),
    saveEditor: async () => {
      const e = ui.editor;
      setUI({ editorBusy: true, editorErr: '' });
      try {
        const body = { ...e, documents: e.documentsText.split('\n'), courses: e.courses };
        await api(e.id ? `/oip/universities/${e.id}` : '/oip/universities', { method: e.id ? 'PUT' : 'POST', body });
        setUI({ editor: null, aiNote: '' });
        await refresh('partners', 'unis');
      } catch (err) { setUI({ editorErr: err.message }); } finally { setUI({ editorBusy: false }); }
    },
    aiAvailable: aiConfigured, aiFilling: ui.aiFilling, aiNote: ui.aiNote,
    aiFill: async () => {
      const e = ui.editor;
      if (!e.name.trim()) { setUI({ editorErr: 'Type the university name first (and its website if you know it).' }); return; }
      setUI({ aiFilling: true, editorErr: '', aiNote: '' });
      try {
        const sug = await api('/oip/ai-suggest', { method: 'POST', body: { name: e.name, url: e.url, semester: 'Fall 2027' } });
        setUi((u) => {
          const cur = u.editor;
          const fill = (k, val) => (cur[k] === '' || cur[k] === null || cur[k] === undefined ? val ?? cur[k] : cur[k]);
          const next = toEditorState({ ...sug, id: cur.id, name: cur.name, courses: cur.courses });
          return {
            ...u,
            aiNote: (sug.method === 'website' ? "The AI read the university's website and filled in the empty fields." : 'The AI filled in the empty fields from a web search.') + ' Check each one, especially the dates, before you save. Its sources are listed at the bottom of the form.',
            editor: {
              ...cur,
              url: fill('url', next.url), city: fill('city', next.city), country: fill('country', next.country), lang: fill('lang', next.lang),
              focus: fill('focus', next.focus), gpa: fill('gpa', next.gpa), region: cur.id ? cur.region : next.region,
              cost: cur.cost.map((c, i) => (c === '' ? next.cost[i] : c)),
              deadlines: cur.deadlines.length ? cur.deadlines : next.deadlines,
              documentsText: cur.documentsText.trim() ? cur.documentsText : next.documentsText,
              sources: next.sources,
            },
          };
        });
      } catch (err) { setUI({ editorErr: err.message }); } finally { setUI({ aiFilling: false }); }
    },

    catalogUrl: ui.catalogUrl, onCatalogUrl: setU1('catalogUrl'), importing: ui.importing, importNote: ui.importNote,
    catalogSubject: ui.catalogSubject, onCatalogSubject: setU1('catalogSubject'),
    catalogFile: ui.catalogFile, clearCatalogFile: () => setUI({ catalogFile: null }),
    onCatalogFile: (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > 25 * 1024 * 1024) { setUI({ editorErr: 'This PDF is larger than 25 MB.' }); return; }
      const reader = new FileReader();
      reader.onload = () => setUI({ catalogFile: { name: file.name, base64: String(reader.result).split(',')[1] }, editorErr: '' });
      reader.readAsDataURL(file);
    },
    importCourses: async () => {
      setUI({ importing: true, editorErr: '', importNote: '' });
      try {
        const r = await api('/oip/ai-courses', { method: 'POST', body: { url: ui.catalogFile ? '' : ui.catalogUrl, pdfBase64: ui.catalogFile?.base64, subject: ui.catalogSubject } });
        setUi((u) => {
          const have = new Set(u.editor.courses.map((c) => c.code.trim().toUpperCase()));
          const added = r.courses.filter((c) => !have.has(c.code.trim().toUpperCase()));
          return { ...u, editor: { ...u.editor, courses: [...u.editor.courses.filter((c) => c.code || c.title), ...added] }, importNote: `The AI found ${added.length} new course${added.length === 1 ? '' : 's'} on that page. Check them, remove the ones AUI students would not take, then save.` };
        });
      } catch (err) { setUI({ editorErr: err.message }); } finally { setUI({ importing: false }); }
    },

    /* ---------- OIP: staff accounts ---------- */
    oipStudents: isOip && s.oipTab === 'students', students: data.students,
    showAiFill: false, // "Fill in with AI search" is built but turned off for now
    oipStaff: isOip && s.oipTab === 'staff', staff: data.staff, staffForm: ui.staffForm, staffErr: ui.staffErr, staffOk: ui.staffOk,
    setStaffForm: (patch) => setUi((u) => ({ ...u, staffForm: { ...u.staffForm, ...patch }, staffErr: '', staffOk: '' })),
    createStaff: async () => {
      try {
        const u = await api('/oip/staff', { method: 'POST', body: ui.staffForm });
        setUI({ staffForm: UI_DEFAULTS.staffForm, staffOk: `Account created for ${u.email}.` });
        await refresh('staff');
      } catch (err) { setUI({ staffErr: err.message }); }
    },

    /* ---------- Coordinator: AUI courses ---------- */
    coordCourses: isCoord && s.coordTab === 'courses',
    schoolCourses: data.catalog.filter((c) => c.school === user.school),
    courseForm: ui.courseForm, courseErr: ui.courseErr, courseOk: ui.courseOk,
    setCourseForm: (patch) => setUi((u) => ({ ...u, courseForm: { ...u.courseForm, ...patch }, courseErr: '', courseOk: '' })),
    editCourse: (c) => { setUI({ courseForm: { id: c.id, code: c.code, title: c.title, credits: c.credits === null ? '' : String(Number(c.credits)), syllabus: c.syllabus }, courseErr: '', courseOk: '' }); const m = document.querySelector('main'); if (m) m.scrollTop = 0; },
    newCourse: () => setUI({ courseForm: UI_DEFAULTS.courseForm, courseErr: '', courseOk: '' }),
    saveCourse: async () => {
      const f = ui.courseForm;
      try {
        await api(f.id ? `/aui-courses/${f.id}` : '/aui-courses', { method: f.id ? 'PUT' : 'POST', body: f });
        setUI({ courseForm: UI_DEFAULTS.courseForm, courseOk: `${f.code || 'Course'} saved.` });
        await refresh('catalog');
      } catch (err) { setUI({ courseErr: err.message }); }
    },

    showAssist: isStudent && s.assist, toggleAssist: () => setUI((u) => ({ assist: !u.assist })),
    msgs: msgs.map((m) => ({ text: m.text, align: m.who === 'me' ? 'flex-end' : 'flex-start', bg: m.who === 'me' ? '#1E4D36' : (m.who === 'warn' ? '#FFF4D6' : (m.who === 'oip' ? '#E6F0EA' : '#F0F0EC')), fg: m.who === 'me' ? '#FFFFFF' : (m.who === 'warn' ? '#7A4E00' : '#1A1A1A') })),
    quick: [
      { text: 'What GPA do I need?', ask: () => ask('What GPA do I need?') },
      { text: 'Is housing included?', ask: () => ask('Is housing included in the exchange?') },
    ],
    draftMsg: s.draftMsg, onMsg: setU1('draftMsg'),
    sendMsg: () => ask(ui.draftMsg),
    onMsgKey: (e) => { if (e.key === 'Enter') ask(ui.draftMsg); },
  };
}
