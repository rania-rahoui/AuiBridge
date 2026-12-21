// Shared styles for the staff panels, matching the prototype look
export const card = { background: '#FFFFFF', border: '1px solid #E5E5E0', borderRadius: 16, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 18 };
export const input = { height: 44, padding: '0 12px', border: '1px solid #D6D6D0', borderRadius: 10, fontSize: 15, background: '#FFFFFF', boxSizing: 'border-box', width: '100%' };
export const textarea = { ...input, height: 'auto', padding: 12, resize: 'vertical', lineHeight: 1.5 };
export const label = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, color: '#3C4043', fontWeight: 500 };
export const primary = { height: 46, padding: '0 20px', borderRadius: 10, border: 0, background: '#1E4D36', color: '#FFFFFF', fontSize: 15 };
export const secondary = { height: 46, padding: '0 20px', borderRadius: 10, border: '1px solid #D6D6D0', background: '#FFFFFF', fontSize: 15 };
export const small = { height: 34, padding: '0 12px', borderRadius: 8, border: '1px solid #D6D6D0', background: '#FFFFFF', fontSize: 13 };
export const h2 = { margin: 0, fontSize: 20, fontWeight: 600 };
export const muted = { fontSize: 14, color: '#5F6368', lineHeight: 1.5 };
export const grid = (cols) => ({ display: 'grid', gridTemplateColumns: cols, gap: 14 });
export const errorBox = { padding: '12px 14px', borderRadius: 10, background: '#FBE2E0', color: '#8A1C14', fontSize: 14 };
export const okBox = { padding: '12px 14px', borderRadius: 10, background: '#DCEFE2', color: '#1E4D36', fontSize: 14 };
