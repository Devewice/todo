import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/ambient.css';
import './styles/buttons.css';
import './styles/shared.css';
import './styles/login.css';
import './styles/forms.css';
import './styles/layout.css';
import './styles/tools-panel.css';
import './styles/todos.css';
import './styles/modal.css';
import './styles/pagination.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
