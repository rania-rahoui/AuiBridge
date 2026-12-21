// OIP: follow every student's exchange journey
import * as S from './ui.js';

const STEPS = ['Profile', 'Discover', 'Compare', 'Course matching', 'Review and approval', 'Roadmap', 'Dashboard'];
const cols = '1.6fr 1.3fr 1.4fr 1fr 1.3fr 0.8fr 0.8fr';

export default function StudentsPanel({ v }) {
  if (!v.students.length) {
    return <section style={S.card}><div style={S.muted}>No students have created an account yet.</div></section>;
  }
  return (
    <section style={{ ...S.card, padding: 0, gap: 0, overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, padding: '14px 22px', background: '#FAFAF7', fontSize: 13, color: '#5F6368', fontWeight: 600 }}>
        <span>Student</span><span>Major</span><span>Destination</span><span>Step</span><span>Courses</span><span>Documents</span><span>Questions</span>
      </div>
      {v.students.map((st) => (
        <div key={st.id} style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, alignItems: 'center', padding: '14px 22px', borderTop: '1px solid #F0F0EC', fontSize: 14 }}>
          <span><b>{st.name}</b><br /><span style={{ color: '#5F6368', fontSize: 13 }}>{st.email}</span></span>
          <span>{st.major || '—'}</span>
          <span>{st.university || <span style={{ color: '#5F6368' }}>Not chosen yet</span>}{st.semester && st.university ? <><br /><span style={{ color: '#5F6368', fontSize: 13 }}>{st.semester}</span></> : null}</span>
          <span>{st.step}/7 · {STEPS[st.step - 1]}</span>
          <span>
            {st.wish} wanted · <span style={{ color: '#1E4D36' }}>{st.approved} approved</span>
            {st.waiting > 0 && <> · <span style={{ color: '#7A4E00' }}>{st.waiting} waiting</span></>}
            {st.rejected > 0 && <> · <span style={{ color: '#8A1C14' }}>{st.rejected} rejected</span></>}
          </span>
          <span>{st.docsDone} ready</span>
          <span style={{ color: st.openQuestions ? '#7A4E00' : '#5F6368' }}>{st.openQuestions ? `${st.openQuestions} open` : 'None'}</span>
        </div>
      ))}
    </section>
  );
}
