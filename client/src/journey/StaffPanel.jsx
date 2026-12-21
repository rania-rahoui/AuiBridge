// OIP: create accounts for school coordinators and OIP staff
import * as S from './ui.js';

export default function StaffPanel({ v }) {
  const f = v.staffForm;
  const set = (k) => (e) => v.setStaffForm({ [k]: e.target.value });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section style={S.card}>
        <h2 style={S.h2}>Add a staff account</h2>
        <div style={S.muted}>Students create their own accounts. Coordinators and OIP staff are added here. Share the first password with them privately.</div>
        <div style={S.grid('1fr 1fr')}>
          <label style={S.label}>Full name<input style={S.input} value={f.name} onChange={set('name')} /></label>
          <label style={S.label}>AUI email<input style={S.input} value={f.email} onChange={set('email')} placeholder="name@aui.ma" /></label>
        </div>
        <div style={S.grid('1fr 1fr 1fr')}>
          <label style={S.label}>Role<select style={S.input} value={f.role} onChange={set('role')}><option value="coordinator">School coordinator</option><option value="oip">OIP staff</option></select></label>
          {f.role === 'coordinator' && (
            <label style={S.label}>School<select style={S.input} value={f.school} onChange={set('school')}><option value="SSE">Science and Engineering (SSE)</option><option value="SBA">Business Administration (SBA)</option><option value="SHSS">Humanities and Social Sciences (SHSS)</option></select></label>
          )}
          <label style={S.label}>First password (8+ characters)<input style={S.input} type="text" value={f.password} onChange={set('password')} /></label>
        </div>
        {v.staffErr && <div style={S.errorBox}>{v.staffErr}</div>}
        {v.staffOk && <div style={S.okBox}>{v.staffOk}</div>}
        <div><button type="button" style={S.primary} onClick={v.createStaff}>Create account</button></div>
      </section>

      <section style={{ ...S.card, padding: 0, gap: 0, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.6fr 1fr', padding: '14px 22px', background: '#FAFAF7', fontSize: 13, color: '#5F6368', fontWeight: 600 }}>
          <span>Name</span><span>Email</span><span>Role</span>
        </div>
        {v.staff.map((u) => (
          <div key={u.id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.6fr 1fr', padding: '14px 22px', borderTop: '1px solid #F0F0EC', fontSize: 15 }}>
            <span>{u.name}</span><span>{u.email}</span><span>{u.title}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
