import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { login, logout, updateUser } from '../store/authSlice';
import { eventBus, EventTypes, User } from '@mfe/shared';
import { useDispatchToAngular } from '../hooks/useBridge';
import { addNotification } from '../store/notificationsSlice';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const authState = useSelector((state: RootState) => state.auth);
  const { updateAuth } = useDispatchToAngular();
  const [eventHistory, setEventHistory] = useState<any[]>([]);

  const handleLogin = () => {
    const mockUser: User = {
      id: '2',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'user',
      avatar: '👩‍💼',
    };

    const token = 'react-token-456';

    // Update Redux store
    dispatch(login({ user: mockUser, token }));

    // Sync to Angular
    updateAuth({
      user: mockUser,
      isAuthenticated: true,
      token,
    });

    // Dispatch event
    eventBus.dispatch(EventTypes.USER_LOGGED_IN, mockUser, 'react');

    // Add notification
    dispatch(addNotification({
      id: Math.random().toString(36).substr(2, 9),
      type: 'success',
      message: 'Logged in successfully from React!',
      duration: 3000,
    }));
  };

  const handleLogout = () => {
    // Update Redux store
    dispatch(logout());

    // Sync to Angular
    updateAuth({
      user: null,
      isAuthenticated: false,
    });

    // Dispatch event
    eventBus.dispatch(EventTypes.USER_LOGGED_OUT, null, 'react');

    // Add notification
    dispatch(addNotification({
      id: Math.random().toString(36).substr(2, 9),
      type: 'info',
      message: 'Logged out successfully',
      duration: 3000,
    }));
  };

  const handleUpdateUser = () => {
    const updatedUser: User = {
      id: authState.user?.id || '2',
      name: 'Bob Smith (Updated from React)',
      email: 'bob@example.com',
      role: 'admin',
      avatar: '👨‍💼',
    };

    // Update Redux store
    dispatch(updateUser(updatedUser));

    // Sync to Angular
    updateAuth({
      ...authState,
      user: updatedUser,
    });

    // Dispatch event
    eventBus.dispatch(EventTypes.USER_UPDATED, updatedUser, 'react');

    // Add notification
    dispatch(addNotification({
      id: Math.random().toString(36).substr(2, 9),
      type: 'success',
      message: 'User updated from React!',
      duration: 3000,
    }));
  };

  const sendCustomEvent = () => {
    const eventData = {
      message: 'Hello from React!',
      timestamp: new Date().toISOString(),
    };

    eventBus.dispatch('custom:react-test', eventData, 'react');

    dispatch(addNotification({
      id: Math.random().toString(36).substr(2, 9),
      type: 'info',
      message: 'Custom event sent from React',
      duration: 3000,
    }));

    loadEventHistory();
  };

  const loadEventHistory = () => {
    setEventHistory(eventBus.getHistory().slice(-10).reverse());
  };

  React.useEffect(() => {
    loadEventHistory();

    // Subscribe to events
    const subscription = eventBus.subscribe('state:updated', () => {
      loadEventHistory();
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div>
      <h1>⚛️ React Dashboard</h1>
      <p className="subtitle">Test state management and cross-framework communication</p>

      <div className="card">
        <h2>Redux Store State</h2>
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
      </div>

      <div className="card">
        <h2>Test Actions</h2>
        <p>These actions will update the Redux store and sync to Angular via the state bridge.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          {!authState.isAuthenticated ? (
            <button className="btn btn-primary" onClick={handleLogin}>
              Login from React
            </button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={handleUpdateUser}>
                Update User from React
              </button>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          <button className="btn btn-secondary" onClick={sendCustomEvent}>
            Send Custom Event
          </button>
          <button className="btn btn-secondary" onClick={loadEventHistory}>
            Refresh Event History
          </button>
        </div>
        <div style={{
          background: '#e3f2fd',
          padding: '1rem',
          borderRadius: '4px',
          marginTop: '1rem',
          borderLeft: '4px solid #1976d2'
        }}>
          <strong style={{ color: '#1976d2' }}>💡 Tip:</strong> Navigate back to the Angular page
          and see how the state is synchronized!
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Event Bus History (Last 10)</h2>
          <button
            className="btn btn-secondary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            onClick={() => {
              eventBus.clearHistory();
              setEventHistory([]);
            }}
          >
            Clear History
          </button>
        </div>
        {eventHistory.length > 0 ? (
          <div>
            {eventHistory.map((event, index) => (
              <div
                key={index}
                style={{
                  border: '1px solid #e0e0e0',
                  borderLeft: `4px solid ${event.source === 'react' ? '#61dafb' : '#dd0031'}`,
                  borderRadius: '4px',
                  padding: '1rem',
                  marginBottom: '1rem'
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                  <strong>{event.type}</strong>
                  <span style={{
                    background: '#f5f5f5',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    textTransform: 'uppercase'
                  }}>
                    {event.source}
                  </span>
                  <span style={{ color: '#999', fontSize: '0.85rem', marginLeft: 'auto' }}>
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
                <pre style={{
                  background: '#f5f5f5',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  overflow: 'auto',
                  margin: 0,
                  fontSize: '0.85rem'
                }}>
                  {JSON.stringify(event.data, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>
            No events recorded yet. Try performing some actions!
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
