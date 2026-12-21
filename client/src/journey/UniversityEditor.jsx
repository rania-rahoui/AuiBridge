// OIP form to add or edit a partner university, its deadlines, documents and course list.
import * as S from './ui.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REGIONS = ['Asia', 'Europe', 'North America', 'Latin America', 'Africa', 'Middle East', 'Oceania'];
const COSTS = ['Housing', 'Food', 'Transport', 'Personal'];

export default function UniversityEditor({ v }) {
  const e = v.editor;
  const set = (k) => (ev) => v.setEditor({ [k]: ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value });
  const setRow = (list, i, k) => (ev) => v.setEditor({ [list]: e[list].map((r, j) => (j === i ? { ...r, [k]: ev.target.value } : r)) });
  const removeRow = (list, i) => () => v.setEditor({ [list]: e[list].filter((_, j) => j !== i) });
  const toggleProg = (p) => () => v.setEditor({ programs: e.programs.includes(p) ? e.programs.filter((x) => x !== p) : [...e.programs, p] });

  return (
    <section style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={S.h2}>{e.id ? `Edit ${e.name || 'university'}` : 'Add a partner university'}</h2>
          <div style={S.muted}>Students see this information. Check dates on the university's official page.</div>
        </div>
        {v.aiAvailable && v.showAiFill && (
          <button type="button" onClick={v.aiFill} disabled={v.aiFilling} style={{ ...S.secondary, borderColor: '#1E4D36', color: '#1E4D36' }}>
            {v.aiFilling ? 'Searching the web…' : '✨ Fill in with AI search'}
          </button>
        )}
      </div>
      {v.aiNote && <div style={S.okBox}>{v.aiNote}</div>}
      {v.editorErr && <div style={S.errorBox}>{v.editorErr}</div>}

      <div style={S.grid('2fr 1fr')}>
        <label style={S.label}>University name *<input style={S.input} value={e.name} onChange={set('name')} /></label>
        <label style={S.label}>Official website<input style={S.input} value={e.url} onChange={set('url')} placeholder="https://" /></label>
      </div>
      <div style={S.grid('1fr 1fr 1fr 1fr')}>
        <label style={S.label}>City<input style={S.input} value={e.city} onChange={set('city')} /></label>
        <label style={S.label}>Country<input style={S.input} value={e.country} onChange={set('country')} /></label>
        <label style={S.label}>Region<select style={S.input} value={e.region} onChange={set('region')}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></label>
        <label style={S.label}>Minimum GPA<input style={S.input} value={e.gpa} onChange={set('gpa')} placeholder="e.g. 3.0" /></label>
      </div>
      <div style={S.grid('1fr 2fr')}>
        <label style={S.label}>Teaching language<input style={S.input} value={e.lang} onChange={set('lang')} /></label>
        <label style={S.label}>Academic focus<input style={S.input} value={e.focus} onChange={set('focus')} placeholder="Computer Science · Business · Engineering" /></label>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={S.label}>Programs</span>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 15 }}>
          {[['Bilateral', 'Bilateral exchange'], ['ISEP', 'ISEP'], ['PEL', 'Planned leave (PEL)']].map(([p, l]) => (
            <label key={p} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={e.programs.includes(p)} onChange={toggleProg(p)} style={{ accentColor: '#1E4D36' }} />{l}
            </label>
          ))}
        </div>
      </div>

      {e.programs.includes('Bilateral') && (
        <div style={S.grid('1fr 1fr 1fr')}>
          <label style={S.label}>Bilateral exchange type
            <select style={S.input} value={e.bxType} onChange={set('bxType')}>
              <option value="">Not known yet</option><option value="full">Full exchange</option><option value="partial">Partial exchange</option><option value="tuition">Tuition only</option>
            </select>
          </label>
          <label style={S.label}>Tuition tier
            <select style={S.input} value={e.tier} onChange={set('tier')}>
              <option value="">Not known yet</option><option value="+">+ (higher than AUI)</option><option value="=">= (same as AUI)</option><option value="−">− (AUI minus 20%)</option>
            </select>
          </label>
          {e.bxType === 'partial' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, paddingTop: 22 }}>
              <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={!!e.bxHousing} onChange={set('bxHousing')} />Housing paid to AUI</label>
              <label style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={!!e.bxFood} onChange={set('bxFood')} />Meal plan paid to AUI</label>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={S.label}>Estimated monthly costs in the host city (MAD)</span>
        <div style={S.grid('1fr 1fr 1fr 1fr')}>
          {COSTS.map((c, i) => (
            <label key={c} style={{ ...S.label, fontWeight: 400 }}>{c}
              <input style={S.input} value={e.cost[i] ?? ''} onChange={(ev) => v.setEditor({ cost: e.cost.map((x, j) => (j === i ? ev.target.value : x)) })} />
            </label>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={S.label}>Deadlines</span>
        {e.deadlines.length === 0 && <div style={S.muted}>No deadlines yet.</div>}
        {e.deadlines.map((d, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '110px 90px 70px 2fr 1.5fr 40px', gap: 8 }}>
            <select style={S.input} value={d.semester} onChange={setRow('deadlines', i, 'semester')} aria-label="Semester"><option value="fall">Fall</option><option value="spring">Spring</option></select>
            <select style={S.input} value={d.month} onChange={setRow('deadlines', i, 'month')} aria-label="Month">{MONTHS.map((m, k) => <option key={m} value={k + 1}>{m}</option>)}</select>
            <input style={S.input} value={d.day} onChange={setRow('deadlines', i, 'day')} aria-label="Day" placeholder="Day" />
            <input style={S.input} value={d.label} onChange={setRow('deadlines', i, 'label')} aria-label="What" placeholder="What happens (e.g. Online application)" />
            <input style={S.input} value={d.source} onChange={setRow('deadlines', i, 'source')} aria-label="Source" placeholder="Source (page or link)" />
            <button type="button" onClick={removeRow('deadlines', i)} style={S.small} aria-label="Remove deadline">×</button>
          </div>
        ))}
        <div><button type="button" style={S.small} onClick={() => v.setEditor({ deadlines: [...e.deadlines, { semester: 'fall', month: 3, day: '', label: '', source: '' }] })}>+ Add a deadline</button></div>
      </div>

      <label style={S.label}>Documents this university asks for (one per line)
        <textarea style={S.textarea} rows={4} value={e.documentsText} onChange={set('documentsText')} placeholder={'Nomination letter from AUI OIP\nOnline application form'} />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={S.label}>Course list (the AI compares these with AUI courses)</span>
        {e.courses.length === 0 && <div style={S.muted}>No courses yet. Add the courses AUI students usually take there, with a short description of each.</div>}
        {e.courses.map((c, i) => (
          <div key={c.id || `n${i}`} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 12, border: '1px solid #F0F0EC', borderRadius: 12, background: '#FAFAF7' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '140px 2fr 80px 1.5fr 40px', gap: 8 }}>
              <input style={S.input} value={c.code} onChange={setRow('courses', i, 'code')} placeholder="Code" aria-label="Course code" />
              <input style={S.input} value={c.title} onChange={setRow('courses', i, 'title')} placeholder="Title" aria-label="Course title" />
              <input style={S.input} value={c.credits ?? ''} onChange={setRow('courses', i, 'credits')} placeholder="Credits" aria-label="Credits" />
              <input style={S.input} value={c.source_url || ''} onChange={setRow('courses', i, 'source_url')} placeholder="Link to the syllabus" aria-label="Syllabus link" />
              <button type="button" onClick={removeRow('courses', i)} style={S.small} aria-label="Remove course">×</button>
            </div>
            <textarea style={S.textarea} rows={2} value={c.syllabus} onChange={setRow('courses', i, 'syllabus')} placeholder="Description: main topics, learning outcomes" aria-label="Course description" />
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" style={S.small} onClick={() => v.setEditor({ courses: [...e.courses, { code: '', title: '', credits: '', syllabus: '', source_url: '' }] })}>+ Add a course</button>
        </div>
        {v.aiAvailable && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14, border: '1px dashed #CFE3D6', borderRadius: 12, background: '#F7FBF8' }}>
            <b style={{ fontSize: 14 }}>✨ Import courses with AI</b>
            <div style={S.muted}>Paste a link to the course catalog (web page or PDF), or upload the PDF. For a big catalog, say which subject to look for.</div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
              <input style={S.input} value={v.catalogUrl} onChange={v.onCatalogUrl} placeholder="https:// link to the catalog page or PDF" aria-label="Catalog link" />
              <input style={S.input} value={v.catalogSubject} onChange={v.onCatalogSubject} placeholder="Subject, e.g. Computer Science" aria-label="Subject" />
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ ...S.small, display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                {v.catalogFile ? `PDF: ${v.catalogFile.name}` : 'Upload a PDF instead'}
                <input type="file" accept="application/pdf" onChange={v.onCatalogFile} style={{ display: 'none' }} />
              </label>
              {v.catalogFile && <button type="button" style={S.small} onClick={v.clearCatalogFile}>Remove PDF</button>}
              <button type="button" style={{ ...S.small, background: '#1E4D36', color: '#FFFFFF', borderColor: '#1E4D36' }} onClick={v.importCourses} disabled={v.importing}>
                {v.importing ? 'Reading the catalog…' : 'Import courses'}
              </button>
            </div>
          </div>
        )}
        {v.importNote && <div style={S.okBox}>{v.importNote}</div>}
      </div>

      {e.sources?.length > 0 && (
        <div style={S.muted}>
          <b>Sources from the AI search:</b>{' '}
          {e.sources.map((s, i) => <span key={i}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.title || s.url}</a></span>)}
        </div>
      )}

      {v.editorErr && <div style={S.errorBox}>{v.editorErr}</div>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" style={S.primary} onClick={v.saveEditor} disabled={v.editorBusy}>{v.editorBusy ? 'Saving…' : 'Save and publish'}</button>
        <button type="button" style={S.secondary} onClick={v.cancelEditor}>Cancel</button>
      </div>
    </section>
  );
}
