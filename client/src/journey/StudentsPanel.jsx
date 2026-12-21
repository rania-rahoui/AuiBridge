// OIP: follow every student's exchange journey
import { useState } from 'react';
import * as S from './ui.js';

const STEPS = ['Profile', 'Discover', 'Compare', 'Course matching', 'Review and approval', 'Roadmap', 'Dashboard'];
const cols = '1.6fr 1.3fr 1.4fr 1fr 1.3fr 0.8fr 0.8fr';

export default function StudentsPanel({ v }) {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const filteredStudents = v.students.filter((st) =>
    [st.name, st.email, st.major, st.university].some(
      (value) => String(value ?? '').toLowerCase().includes(query)
    )
  );

  if (!v.students.length) {
    return <section style={S.card}><div style={S.muted}>No students have created an account yet.</div></section>;
  }

  return (
    <section style={{ ...S.card, padding: 0, gap: 0, overflow: 'hidden' }}>

      <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="search"
            aria-label="Search students"
            placeholder="Search by name, email, major or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '12px 14px',
              border: '1px solid #D6D6D0',
              borderRadius: 10,
              fontSize: 14
            }}
          />
          <button
            type="button"
            onClick={() => setSearch('')}
            style={{
              padding: '10px 16px',
              border: '1px solid #D6D6D0',
              borderRadius: 10,
              background: '#FFFFFF',
              color: '#1E4D36',
              cursor: 'pointer'
            }}
          >
            Clear
          </button>
        </div>

        <div role="status" style={{ fontSize: 13, color: '#5F6368' }}>
          Showing {filteredStudents.length} of {v.students.length} students
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, padding: '14px 22px', background: '#FAFAF7', fontSize: 13, color: '#5F6368', fontWeight: 600 }}>
        <span>Student</span><span>Major</span><span>Destination</span><span>Step</span><span>Courses</span><span>Documents</span><span>Questions</span>
      </div>

      {filteredStudents.length === 0 && (
        <div style={{ padding: 24, textAlign: 'center', color: '#5F6368' }}>
          No students match your search.
        </div>
      )}

      {filteredStudents.map((st) => (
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
