import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';

/**
 * Mount function for Module Federation
 * This function is called by the Angular host to mount the React app
 */
export const mount = (container: HTMLElement, initialPath: string = '/') => {
  const root = ReactDOM.createRoot(container);

  root.render(
    <React.StrictMode>
      <Provider store={store}>
        <App initialPath={initialPath} />
      </Provider>
    </React.StrictMode>
  );

  console.log('⚛️ React MFE mounted successfully');

  return () => {
    root.unmount();
    console.log('⚛️ React MFE unmounted');
  };
};

/**
 * Unmount function (optional, for cleanup)
 */
export const unmount = (container: HTMLElement) => {
  const root = ReactDOM.createRoot(container);
  root.unmount();
};
