import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Tooltip } from 'react-tooltip';
import './Styles/Index.css';
import App from './App.jsx';
import ThemeProvider from './Components/Layout/ThemeProvider.jsx';
import { store } from './Redux/Store.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        {/* Turns movement off for people who ask their system for reduced motion */}
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <App />
            <Tooltip id="app-tooltip" />
          </ThemeProvider>
        </MotionConfig>
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
