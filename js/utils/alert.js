// SweetAlert2 wrapper: success and error alerts (requires SweetAlert2 loaded globally)
export function showSuccess(message, title = 'Success') {
  if (typeof window.Swal !== 'undefined') {
    window.Swal.fire({ title, text: message, icon: 'success' });
  }
}

export function showError(message, title = 'Error') {
  if (typeof window.Swal !== 'undefined') {
    window.Swal.fire({ title, text: message, icon: 'error' });
  }
}
