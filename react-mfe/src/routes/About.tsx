import React from 'react';

const About: React.FC = () => {
  return (
    <div>
      <h1>About React MFE</h1>
      <p className="subtitle">Learn more about this micro frontend implementation</p>

      <div className="card">
        <h2>What is Module Federation?</h2>
        <p>
          Module Federation is a Webpack 5 feature that allows a JavaScript application
          to dynamically load code from another application at runtime. This enables
          true micro frontend architecture where each application can be:
        </p>
        <ul>
          <li>Developed independently</li>
          <li>Deployed independently</li>
          <li>Updated independently</li>
          <li>Tested independently</li>
        </ul>
      </div>

      <div className="card">
        <h2>Architecture Benefits</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div>
            <h3 style={{ color: '#61dafb', fontSize: '1rem' }}>🔄 Independent Development</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Teams can work on Angular and React apps separately without conflicts.
            </p>
          </div>
          <div>
            <h3 style={{ color: '#61dafb', fontSize: '1rem' }}>🚀 Independent Deployment</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Deploy React MFE without touching the Angular host.
            </p>
          </div>
          <div>
            <h3 style={{ color: '#61dafb', fontSize: '1rem' }}>📦 Technology Freedom</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Use different frameworks and versions in the same application.
            </p>
          </div>
          <div>
            <h3 style={{ color: '#61dafb', fontSize: '1rem' }}>🔗 Runtime Integration</h3>
            <p style={{ fontSize: '0.9rem' }}>
              Load modules at runtime instead of build time.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>State Management</h2>
        <p>This MFE uses Redux Toolkit for local state management:</p>
        <pre style={{
          background: '#f5f5f5',
          padding: '1rem',
          borderRadius: '4px',
          overflow: 'auto'
        }}>
{`// Redux Toolkit Slice Example
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    }
  }
});`}
        </pre>
      </div>

      <div className="card">
        <h2>Communication Patterns</h2>
        <div style={{ marginTop: '1rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>1. Event Bus</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
            Loosely coupled communication using custom events.
          </p>

          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>2. State Bridge</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
            Automatic synchronization between RxJS (Angular) and Redux (React).
          </p>

          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>3. Shared Types</h3>
          <p style={{ fontSize: '0.9rem' }}>
            TypeScript interfaces ensure type safety across boundaries.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
