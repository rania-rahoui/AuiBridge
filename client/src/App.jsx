import { useAuth } from './AuthContext.jsx';
import Login from './Login.jsx';
import JourneyView from './journey/JourneyView.jsx';
import { useJourney } from './journey/useJourney.js';

function Journey() {
  const v = useJourney();
  if (v.loading) {
    return (
      <div style={{ height: '100vh', display: 'grid', placeItems: 'center', color: '#5F6368' }}>
        {v.error ? <div>{v.error} · <button onClick={v.logout}>Log out</button></div> : 'Loading AUIBridge…'}
      </div>
    );
  }
  return <JourneyView v={v} />;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Journey /> : <Login />;
}
