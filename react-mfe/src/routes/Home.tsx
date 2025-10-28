import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const Home: React.FC = () => {
  const authState = useSelector((state: RootState) => state.auth);

  return (
    <div>
      <h1>⚛️ React MFE Home</h1>
      <p className="subtitle">This is the React micro frontend loaded via Module Federation</p>

      <div className="card">
        <h2>Welcome to React 18!</h2>
        <p>
          This React application is running independently with its own:
        </p>
        <ul>
          <li>Redux Toolkit store for state management</li>
          <li>React Router for internal navigation</li>
          <li>Component lifecycle and rendering</li>
        </ul>
        <p>
          Yet it seamlessly communicates with the Angular host application through
          the shared event bus and state bridge!
        </p>
      </div>

      <div className="card">
        <h2>Current Auth State (Redux)</h2>
        <div className="state-display">
          <div className="state-row">
            <strong>Authenticated:</strong>
            <span className={authState.isAuthenticated ? 'success' : 'error'}>
              {authState.isAuthenticated ? 'Yes' : 'No'}
            </span>
          </div>
          {authState.user && (
            <>
              <div className="state-row">
                <strong>User:</strong>
                <span>{authState.user.name}</span>
              </div>
              <div className="state-row">
                <strong>Email:</strong>
                <span>{authState.user.email}</span>
              </div>
              <div className="state-row">
                <strong>Role:</strong>
                <span className="role-badge">{authState.user.role}</span>
              </div>
            </>
          )}
        </div>
        <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
          💡 This state is synchronized with Angular's RxJS state in real-time!
        </p>
      </div>

      <div className="card">
        <h2>Features</h2>
        <ul>
          <li>✅ React 18 with latest features</li>
          <li>✅ Redux Toolkit for state management</li>
          <li>✅ React Router v6 for navigation</li>
          <li>✅ TypeScript for type safety</li>
          <li>✅ Real-time state sync with Angular</li>
          <li>✅ Event-driven communication</li>
        </ul>
      </div>
    </div>
  );
};

export default Home;
