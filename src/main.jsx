import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

if (window.location.hash.includes('access_token=') && !new URLSearchParams(window.location.search).get('route')) {
  const target = new URL(window.location.href);
  target.searchParams.set('route', '/admin');
  window.history.replaceState(null, '', `${target.pathname}${target.search}${target.hash}`);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
