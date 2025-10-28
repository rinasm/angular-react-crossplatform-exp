import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useBridge } from './hooks/useBridge';
import Home from './routes/Home';
import About from './routes/About';
import Dashboard from './routes/Dashboard';
import './App.css';

interface AppProps {
  initialPath?: string;
}

const App: React.FC<AppProps> = ({ initialPath = '/' }) => {
  // Initialize bridge to sync with Angular
  useBridge();

  return (
    <BrowserRouter basename="/react">
      <div className="react-app">
        <div className="react-nav">
          <h3>⚛️ React MFE Navigation</h3>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/dashboard">Dashboard</Link>
          </nav>
        </div>
        <div className="react-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
