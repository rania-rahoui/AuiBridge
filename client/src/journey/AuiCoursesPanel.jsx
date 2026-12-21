// Coordinator: keep the AUI course descriptions of their school up to date (the AI compares them)
import * as S from './ui.js';

export default function AuiCoursesPanel({ v }) {
  const f = v.courseForm;
  const set = (k) => (e) => v.setCourseForm({ [k]: e.target.value });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section style={S.card}>
        <h2 style={S.h2}>{f.id ? `Edit ${f.code}` : 'Add an AUI course'}</h2>
        <div style={S.muted}>Paste the official catalog description or syllabus. The more detail (topics, learning outcomes), the better the AI matching.</div>
        <div style={S.grid('160px 2fr 100px')}>
          <label style={S.label}>Code<input style={S.input} value={f.code} onChange={set('code')} disabled={!!f.id} placeholder="CSC 3324" /></label>
          <label style={S.label}>Title<input style={S.input} value={f.title} onChange={set('title')} /></label>
          <label style={S.label}>Credits<input style={S.input} value={f.credits} onChange={set('credits')} /></label>
        </div>
        <label style={S.label}>Description / syllabus<textarea style={S.textarea} rows={4} value={f.syllabus} onChange={set('syllabus')} /></label>
        {v.courseErr && <div style={S.errorBox}>{v.courseErr}</div>}
        {v.courseOk && <div style={S.okBox}>{v.courseOk}</div>}
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" style={S.primary} onClick={v.saveCourse}>{f.id ? 'Save changes' : 'Add course'}</button>
          {f.id && <button type="button" style={S.secondary} onClick={v.newCourse}>Cancel</button>}
        </div>
      </section>

      <section style={{ ...S.card, padding: 0, gap: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1.2fr 3fr 70px', gap: 12, padding: '14px 22px', background: '#FAFAF7', fontSize: 13, color: '#5F6368', fontWeight: 600 }}>
          <span>Code</span><span>Title</span><span>Description</span><span />
        </div>
        {v.schoolCourses.map((c) => (
          <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '120px 1.2fr 3fr 70px', gap: 12, alignItems: 'start', padding: '14px 22px', borderTop: '1px solid #F0F0EC', fontSize: 14 }}>
            <b>{c.code}</b><span>{c.title}</span><span style={{ color: '#5F6368', lineHeight: 1.5 }}>{c.syllabus}</span>
            <button type="button" style={S.small} onClick={() => v.editCourse(c)}>Edit</button>
          </div>
        ))}
      </section>
    </div>
  );
}
