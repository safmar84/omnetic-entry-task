import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import GlobalStyles from './GlobalStyles';
import './i18n/i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <GlobalStyles />
  </StrictMode>
);
