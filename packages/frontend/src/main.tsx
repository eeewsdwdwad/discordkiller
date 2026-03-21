console.log('[NEXUS] main.tsx loading...');

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

console.log('[NEXUS] Imports loaded, mounting React app...');

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  console.log('[NEXUS] Performance monitoring initialized');
}

const rootElement = document.getElementById('root');
console.log('[NEXUS] Root element:', rootElement);

if (!rootElement) {
  console.error('[NEXUS] ERROR: Root element not found!');
  document.body.innerHTML = '<div style="color: red; padding: 20px; font-size: 24px;">ERROR: Root element not found!</div>';
} else {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <BrowserRouter
    future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    }}
  >
          <App />
        </BrowserRouter>
      </React.StrictMode>
    );
    console.log('[NEXUS] React app mounted successfully!');
  } catch (error) {
    console.error('[NEXUS] ERROR mounting React app:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    document.body.innerHTML = `<div style="color: red; padding: 20px; font-size: 24px;">ERROR: ${errorMessage}</div>`;
  }
}
