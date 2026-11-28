import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import '@fontsource/archivo/latin-400.css';
import '@fontsource/archivo/latin-500.css';
import '@fontsource/archivo/latin-600.css';
import '@fontsource/archivo/latin-700.css';
import './index.css';
import App from './App.tsx';

const container = document.getElementById('root')!;

// Prerendered markup is only for the root route "/"; for "/admin" mount cleanly
// with createRoot so React doesn't try to hydrate root-page markup onto /admin.
function mount() {
  const isRoot = window.location.pathname === '/' || window.location.pathname === '';
  const tree = (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );

  if (isRoot && container.hasChildNodes()) {
    hydrateRoot(container, tree);
  } else {
    createRoot(container).render(tree);
  }
}

requestAnimationFrame(() => setTimeout(mount, 0));
