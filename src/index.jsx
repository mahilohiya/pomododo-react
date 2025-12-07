import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

function ensureRootDiv() {
  let root = document.getElementById('root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);
  }
  return root;
}

const rootElement = ensureRootDiv();
const root = createRoot(rootElement);
root.render(<App />);
