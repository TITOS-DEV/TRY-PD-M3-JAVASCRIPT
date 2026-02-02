// Events view: list of events and CRUD (adetEvents, cmin only); uses SweetAlert for success/error
import { getEvents, createEvent, updateEvent, deleteEvent, MAX_CAPACITY } from '../services/eventService.js';
import { isAdmin, getSession } from '../services/authService.js';
import { validateForm, VALIDATORS } from '../utils/validators.js';
import { showSuccess, showError } from '../utils/alert.js';
import { navigateTo } from '../router.js';

// Validation rules for event form
const eventSchema = {
  title: [VALIDATORS.required, VALIDATORS.minLength(2)],
  description: [VALIDATORS.required],
  date: [VALIDATORS.required, VALIDATORS.futureDate],
  time: [VALIDATORS.required],
  location: [VALIDATORS.required],
  capacity: [VALIDATORS.required, (v) => VALIDATORS.capacity(v, MAX_CAPACITY)]
};

// Formats date string for display (e.g. 15 Mar 2025)
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Escapes text so it can be safely shown in HTML (avoids XSS)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

let mainContainer;

// Opens modal with event form (create or edit); on save calls API and refreshes list
function openModal(title, event) {
  const isEdit = !!event;
  const overlay = document.createElement('div');
  overlay.className = 'modal fade show';
  overlay.style.display = 'block';
  overlay.style.backgroundColor = 'rgba(0,0,0,0.5)';
  overlay.setAttribute('tabindex', '-1');

  overlay.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">${title}</h5>
          <button type="button" class="btn-close" id="modal-close" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <form id="form-event" novalidate>
            <input type="hidden" id="event-id" value="${event ? event.id : ''}">
            <div class="mb-3">
              <label for="event-title" class="form-label">Title</label>
              <input type="text" id="event-title" name="title" class="form-control" value="${event ? escapeHtml(event.title) : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-title"></span>
            </div>
            <div class="mb-3">
              <label for="event-description" class="form-label">Description</label>
              <input type="text" id="event-description" name="description" class="form-control" value="${event ? escapeHtml(event.description) : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-description"></span>
            </div>
            <div class="mb-3">
              <label for="event-date" class="form-label">Date</label>
              <input type="date" id="event-date" name="date" class="form-control" value="${event ? event.date : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-date"></span>
            </div>
            <div class="mb-3">
              <label for="event-time" class="form-label">Time</label>
              <input type="time" id="event-time" name="time" class="form-control" value="${event ? event.time : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-time"></span>
            </div>
            <div class="mb-3">
              <label for="event-location" class="form-label">Location</label>
              <input type="text" id="event-location" name="location" class="form-control" value="${event ? escapeHtml(event.location) : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-location"></span>
            </div>
            <div class="mb-3">
              <label for="event-capacity" class="form-label">Capacity (max ${MAX_CAPACITY})</label>
              <input type="number" id="event-capacity" name="capacity" class="form-control" min="1" max="${MAX_CAPACITY}" value="${event ? event.capacity : ''}" required>
              <span class="invalid-feedback-custom d-block" id="error-capacity"></span>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" id="modal-cancel">Cancel</button>
          <button type="button" class="btn btn-primary" id="modal-save">${isEdit ? 'Save' : 'Create event'}</button>
        </div>
      </div>
    </div>
  `;

  function closeModal() {
    overlay.remove();
  }

  // Close on X, Cancel, or click on backdrop
  overlay.querySelector('#modal-close').addEventListener('click', closeModal);
  overlay.querySelector('#modal-cancel').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  const form = overlay.querySelector('#form-event');
  overlay.querySelector('#modal-save').addEventListener('click', async () => {
    const formData = {
      title: form.title.value.trim(),
      description: form.description.value.trim(),
      date: form.date.value,
      time: form.time.value,
      location: form.location.value.trim(),
      capacity: parseInt(form.capacity.value, 10)
    };

    // Clear previous errors and validate
    overlay.querySelectorAll('.invalid-feedback-custom').forEach((el) => (el.textContent = ''));
    const result = validateForm(formData, eventSchema);
    if (!result.valid) {
      Object.keys(result.errors).forEach((field) => {
        const el = overlay.querySelector('#error-' + field);
        if (el) el.textContent = result.errors[field];
      });
      return;
    }

    const session = getSession();
    const userId = session.user.id;
    const id = form.querySelector('#event-id').value;

    try {
      if (id) {
        await updateEvent(Number(id), formData);
        showSuccess('Event updated successfully.');
      } else {
        await createEvent({ ...formData, createdBy: userId });
        showSuccess('Event created successfully.');
      }
      closeModal();
      loadEventsList();
    } catch (err) {
      showError(err.message || 'Failed to save event.');
      const capEl = overlay.querySelector('#error-capacity');
      if (capEl && err.message.includes('capacity')) capEl.textContent = err.message;
    }
  });

  document.body.appendChild(overlay);
}

// Renders one event card and appends it to the grid; admin sees Edit/Delete buttons
function renderEventCard(event, grid) {
  const col = document.createElement('div');
  col.className = 'col-12 col-md-6 col-lg-4 mb-3';
  const card = document.createElement('div');
  card.className = 'card h-100 shadow-sm';
  card.innerHTML = `
    <div class="card-body">
      <h5 class="card-title">${escapeHtml(event.title)}</h5>
      <p class="card-text text-muted small">${formatDate(event.date)} · ${event.time || ''} · ${escapeHtml(event.location)}</p>
      <p class="card-text small">${escapeHtml(event.description)}</p>
      <p class="card-text text-muted small">Capacity: ${event.capacity}</p>
      <div class="event-actions"></div>
    </div>
  `;

  const actions = card.querySelector('.event-actions');
  if (isAdmin()) {
    // Admin: Edit opens modal with event data; Delete confirms then calls API
    const btnEdit = document.createElement('button');
    btnEdit.type = 'button';
    btnEdit.className = 'btn btn-outline-info btn-sm me-1';
    btnEdit.textContent = 'Edit';
    btnEdit.addEventListener('click', () => openModal('Edit event', event));
    const btnDelete = document.createElement('button');
    btnDelete.type = 'button';
    btnDelete.className = 'btn btn-outline-danger btn-sm';
    btnDelete.textContent = 'Delete';
    btnDelete.addEventListener('click', async () => {
      if (!confirm('Delete this event?')) return;
      try {
        await deleteEvent(event.id);
        showSuccess('Event deleted.');
        loadEventsList();
      } catch (err) {
        showError(err.message || 'Failed to delete event.');
      }
    });
    actions.append(btnEdit, btnDelete);
  }
  col.appendChild(card);
  grid.appendChild(col);
}

// Fetches events from API and fills the grid, or shows empty/error message
function loadEventsList() {
  const grid = mainContainer.querySelector('.row.events-grid');
  if (!grid) return;

  getEvents()
    .then((events) => {
      grid.innerHTML = '';
      if (events.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center text-muted py-5">No events yet. Create one if you are an admin.</div>';
        return;
      }
      events.forEach((ev) => renderEventCard(ev, grid));
    })
    .catch((err) => {
      showError(err.message || 'Failed to load events.');
      grid.innerHTML = '<div class="col-12 text-center text-muted py-5">Could not load events. Make sure json-server is running.</div>';
    });
}

export default function renderEvents(container) {
  mainContainer = container;
  const admin = isAdmin();

  // Header with title and "New event" button (only for admin)
  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
      <h1 class="h4 mb-0">Events</h1>
      ${admin ? '<button type="button" class="btn btn-primary" id="btn-new-event">New event</button>' : ''}
    </div>
    <div class="row events-grid">
      <div class="col-12 text-center text-muted py-4">Loading events...</div>
    </div>
  `;

  const btnNew = container.querySelector('#btn-new-event');
  if (btnNew) {
    btnNew.addEventListener('click', () => openModal('New event'));
  }

  loadEventsList();
}
