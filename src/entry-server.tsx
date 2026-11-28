import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';

import App from './App';

/**
 * Server entry used at build time to prerender the static HTML that ships in
 * dist/index.html for "/". The client then hydrates it via main.tsx.
 */
export function render() {
  return renderToString(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );
}
