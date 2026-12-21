import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const input = { height: 48, padding: '0 14px', border: '1px solid #D6D6D0', borderRadius: 10, fontSize: 15, background: '#FFFFFF', boxSizing: 'border-box', width: '100%' };
const label = { fontSize: 14, color: '#5F6368', display: 'flex', flexDirection: 'column', gap: 6 };

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register({ name: form.name, email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F7F7F4', padding: 32, boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: -1.5, color: '#1E4D36', lineHeight: 1.1 }}>AUIBridge</div>
          <div style={{ fontSize: 12, letterSpacing: 2, fontWeight: 600, color: '#1E4D36', marginTop: 8 }}>YOUR WORLD, WITHIN REACH</div>
        </div>

        <form onSubmit={submit} style={{ width: '100%', boxSizing: 'border-box', background: '#FFFFFF', border: '1px solid #E5E5E0', borderRadius: 16, padding: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{mode === 'login' ? 'Log in' : 'Create your student account'}</h1>

          {mode === 'register' && (
            <label style={label}>Full name<input style={input} value={form.name} onChange={set('name')} required /></label>
          )}

          <label style={label}>AUI email<input style={input} type="email" value={form.email} onChange={set('email')} placeholder="name@aui.ma" required /></label>

          <div style={label}>
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                style={{ ...input, paddingRight: 70 }}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 0,
                  background: 'none',
                  color: '#1E4D36',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <div role="alert" style={{ padding: '12px 14px', borderRadius: 10, background: '#FBE2E0', color: '#8A1C14', fontSize: 14 }}>{error}</div>}

          <button disabled={busy} style={{ height: 48, borderRadius: 10, border: 0, background: '#1E4D36', color: '#FFFFFF', fontSize: 16, fontWeight: 500 }}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>

          <div style={{ fontSize: 14, color: '#5F6368', textAlign: 'center' }}>
            {mode === 'login' ? (
              <>New student? <button type="button" onClick={() => { setMode('register'); setError(''); setShowPassword(false); setForm({ name: '', email: '', password: '' }); }} style={{ border: 0, background: 'none', color: '#1E4D36', textDecoration: 'underline', fontSize: 14, padding: 0 }}>Create an account</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => { setMode('login'); setError(''); setShowPassword(false); }} style={{ border: 0, background: 'none', color: '#1E4D36', textDecoration: 'underline', fontSize: 14, padding: 0 }}>Log in</button></>
            )}
          </div>
        </form>

        <div style={{ fontSize: 13, color: '#5F6368', textAlign: 'center', lineHeight: 1.6 }}>
          Students create their own account with their AUI email. Coordinator and OIP accounts are created by OIP.
        </div>
      </div>
    </div>
  );
}
