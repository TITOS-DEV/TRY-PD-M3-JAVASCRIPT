// Login view: form, validation, call auth service, then redirect to events or show error
import { login } from '../services/authService.js';
import { validateForm, VALIDATORS } from '../utils/validators.js';
import { showSuccess, showError } from '../utils/alert.js';
import { navigateTo, updateHeader } from '../router.js';

const schema = {
  email: [VALIDATORS.required, VALIDATORS.email],
  password: [VALIDATORS.required, VALIDATORS.password]
};

export default function renderLogin(container) {
  // Build login form HTML
  container.innerHTML = `
    <div class="row justify-content-center min-vh-50 py-5">
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h4 mb-4 text-center">Log in</h1>
            <form id="form-login" novalidate>
              <div class="mb-3">
                <label for="login-email" class="form-label">Email</label>
                <input type="email" id="login-email" name="email" class="form-control" autocomplete="email" required>
                <span class="invalid-feedback-custom d-block" id="error-email"></span>
              </div>
              <div class="mb-3">
                <label for="login-password" class="form-label">Password</label>
                <input type="password" id="login-password" name="password" class="form-control" autocomplete="current-password" required>
                <span class="invalid-feedback-custom d-block" id="error-password"></span>
              </div>
              <button type="submit" class="btn btn-primary w-100">Log in</button>
            </form>
            <p class="mt-3 mb-0 text-center text-muted small">
              Don't have an account? <a href="#/register" data-link>Sign up</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('form-login');
  const errorEmail = document.getElementById('error-email');
  const errorPassword = document.getElementById('error-password');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEmail.textContent = '';
    errorPassword.textContent = '';

    const data = {
      email: form.email.value.trim(),
      password: form.password.value
    };

    // Validate before calling API
    const result = validateForm(data, schema);
    if (!result.valid) {
      if (result.errors.email) errorEmail.textContent = result.errors.email;
      if (result.errors.password) errorPassword.textContent = result.errors.password;
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      await login(data.email, data.password);
      updateHeader();
      showSuccess('You have been logged in successfully.');
      navigateTo('/events');
    } catch (err) {
      showError(err.message || 'Login failed.');
      errorPassword.textContent = err.message || 'Invalid credentials.';
    } finally {
      btn.disabled = false;
    }
  });

  // Handle link clicks for SPA navigation (e.g. Sign up)
  container.querySelectorAll('[data-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(link.getAttribute('href').slice(1));
    });
  });
}
