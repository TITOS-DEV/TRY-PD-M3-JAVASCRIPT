// Auth service: login, register, session stored in Local Storage; talks to json-server
const API_BASE = 'http://localhost:3000';
const STORAGE_KEY = 'eventos_session';

// Returns stored session object or null
export function getSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

// Saves session (e.g. after login) to Local Storage
export function setSession(session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Error saving session:', e);
  }
}

// Removes session from Local Storage (logout)
export function logout() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing session:', e);
  }
}

// True if user is logged in (session exists)
export function isAuthenticated() {
  return getSession() !== null;
}

// True if current user has role 'admin'
export function isAdmin() {
  const session = getSession();
  return session && session.user && session.user.role === 'admin';
}

// Fetches user by email, checks password; saves session and returns user (without password)
export async function login(email, password) {
  const res = await fetch(API_BASE + '/users?email=' + encodeURIComponent(email));
  if (!res.ok) throw new Error('Connection error. Please try again.');

  const users = await res.json();
  const user = Array.isArray(users) ? users[0] : users;

  if (!user) throw new Error('Invalid credentials.');
  if (user.password !== password) throw new Error('Invalid credentials.');

  const userSafe = { id: user.id, name: user.name, email: user.email, role: user.role };
  setSession({ user: userSafe });
  return { user: userSafe };
}

// Checks email not taken, gets next id, POSTs new user; saves session and returns user (without password)
export async function register(data) {
  const res = await fetch(API_BASE + '/users?email=' + encodeURIComponent(data.email));
  if (!res.ok) throw new Error('Connection error. Please try again.');

  const existing = await res.json();
  if (Array.isArray(existing) && existing.length > 0) {
    throw new Error('An account with this email already exists.');
  }

  const resMaxId = await fetch(API_BASE + '/users?_sort=id&_order=desc&_limit=1');
  const list = await resMaxId.json();
  const nextId = Array.isArray(list) && list.length > 0 ? list[0].id + 1 : 1;

  const newUser = {
    id: nextId,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password,
    role: 'visitante'
  };

  const createRes = await fetch(API_BASE + '/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newUser)
  });
  if (!createRes.ok) throw new Error('Could not create account.');

  const userSafe = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
  setSession({ user: userSafe });
  return { user: userSafe };
}
