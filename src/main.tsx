import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@ds/tokens/theme.css';
import { App } from '@app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
