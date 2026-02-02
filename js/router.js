// SPA router: hash-based routes (#/path), protects by auth
import { isAuthenticated, logout, getSession } from './services/authService.js';
import { showSuccess } from './utils/alert.js';

// Route config: view name and whether user must be logged in
const ROUTES = {
  '/login': { view: 'login', requiresAuth: false },
  '/register': { view: 'register', requiresAuth: false },
  '/events': { view: 'events', requiresAuth: true }
};

let currentView = null;

// Reads current path from window hash (e.g. #/events -> /events)
export function getCurrentPath() {
  const hash = window.location.hash.slice(1) || '/';
  const path = hash.split('?')[0];
  return path === '' ? '/' : path;
}

// Changes route by setting window hash
export function navigateTo(path) {
  if (!path.startsWith('/')) path = '/' + path;
  window.location.hash = path;
}

// Resolves path: if auth required and not logged in -> redirect to login; if on login/register and logged in -> redirect to events
function resolveRoute(path) {
  const route = ROUTES[path];
  if (!route) return { view: 'events' };

  if (route.requiresAuth && !isAuthenticated()) {
    navigateTo('/login');
    return null;
  }

  if (!route.requiresAuth && isAuthenticated() && (path === '/login' || path === '/register')) {
    navigateTo('/events');
    return null;
  }

  return { view: route.view };
}

// Dynamically imports and renders the view for the given name
export async function renderView(viewName) {
  if (currentView === viewName) return;
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = '<p class="text-center text-muted py-4">Loading...</p>';
  currentView = viewName;

  try {
    const module = await import(`./views/${viewName}.js`);
    const render = module.default;
    if (typeof render === 'function') {
      main.innerHTML = '';
      await render(main);
    }
  } catch (e) {
    console.error('Error loading view:', e);
    main.innerHTML = '<p class="text-center text-muted">Error loading page. <a href="#/events">Go to Events</a></p>';
  }
}

// Starts router: listens to hashchange and runs handler on load
export function initRouter() {
  const handleRoute = async () => {
    const path = getCurrentPath();
    const resolved = resolveRoute(path);
    if (!resolved) return;
    await renderView(resolved.view);
  };

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

// Shows or hides header and user info / logout button depending on auth
export function updateHeader() {
  const header = document.getElementById('header');
  const userInfo = document.getElementById('user-info');
  const btnLogout = document.getElementById('btn-logout');
  if (!header || !userInfo || !btnLogout) return;

  if (isAuthenticated()) {
    const session = getSession();
    const user = session.user;
    header.classList.remove('d-none');
    userInfo.textContent = user.name;
    btnLogout.onclick = function () {
      logout();
      updateHeader();
      navigateTo('/login');
      showSuccess('You have been logged out.');
    };
  } else {
    header.classList.add('d-none');
    userInfo.textContent = '';
    btnLogout.onclick = null;
  }
}
