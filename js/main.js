// Entry point: initialises router and header, then redirects to login or events
import { initRouter, updateHeader, getCurrentPath, navigateTo } from './router.js';
import { isAuthenticated } from './services/authService.js';

function init() {
  initRouter();
  updateHeader();
  // If no hash or auth routes, send user to events (if logged in) or login (if not)
  const path = getCurrentPath();
  if (!path || path === '/' || path === '/login' || path === '/register') {
    if (isAuthenticated()) {
      navigateTo('/events');
    } else {
      navigateTo('/login');
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
