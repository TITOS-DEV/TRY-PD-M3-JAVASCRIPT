// Event service: CRUD for events via Fetch against json-server
const API_BASE = 'http://localhost:3000';
const EVENTS_URL = API_BASE + '/events';

export const MAX_CAPACITY = 5000;

// Fetches all events sorted by date ascending
export async function getEvents() {
  const res = await fetch(EVENTS_URL + '?_sort=date&_order=asc');
  if (!res.ok) throw new Error('Failed to load events.');
  return res.json();
}

// Creates a new event; throws if capacity exceeds MAX_CAPACITY
export async function createEvent(event) {
  if (event.capacity > MAX_CAPACITY) {
    throw new Error('Maximum allowed capacity is ' + MAX_CAPACITY + '.');
  }
  const res = await fetch(EVENTS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event)
  });
  if (!res.ok) throw new Error('Failed to create event.');
  return res.json();
}

// Updates event by id; throws if not found or capacity invalid
export async function updateEvent(id, data) {
  if (data.capacity != null && data.capacity > MAX_CAPACITY) {
    throw new Error('Maximum allowed capacity is ' + MAX_CAPACITY + '.');
  }
  const res = await fetch(EVENTS_URL + '/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (res.status === 404) throw new Error('Event not found.');
  if (!res.ok) throw new Error('Failed to update event.');
  return res.json();
}

// Deletes event by id; throws if not found
export async function deleteEvent(id) {
  const res = await fetch(EVENTS_URL + '/' + id, { method: 'DELETE' });
  if (res.status === 404) throw new Error('Event not found.');
  if (!res.ok) throw new Error('Failed to delete event.');
}
