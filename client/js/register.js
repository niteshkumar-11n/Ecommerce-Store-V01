// Redirect if already logged in
if (getToken()) {
  window.location.href = 'index.html';
}

const form = document.getElementById('registerForm');
const passwordInput = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const togglePassword = document.getElementById('togglePassword');
const registerBtn = document.getElementById('registerBtn');

if (togglePassword) {
  togglePassword.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      togglePassword.innerHTML = '<i class="bi bi-eye-slash"></i>';
    } else {
      passwordInput.type = 'password';
      togglePassword.innerHTML = '<i class="bi bi-eye"></i>';
    }
  });
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const password = passwordInput.value;
    const confirmPwd = confirmPassword.value;
    const terms = document.getElementById('terms');

    if (!name || !email || !password || !phone || !address) {
      showAlert('Please fill in all fields', 'danger');
      return;
    }
    if (password.length < 6) {
      showAlert('Password must be at least 6 characters', 'danger');
      return;
    }
    if (password !== confirmPwd) {
      showAlert('Passwords do not match', 'danger');
      return;
    }
    if (terms && !terms.checked) {
      showAlert('Please accept Terms & Conditions', 'danger');
      return;
    }

    registerBtn.disabled = true;
    registerBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Creating Account...';

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, address, password })
      });
      const data = await res.json();

      if (res.ok) {
        setAuth(data.token, { _id: data._id, name: data.name, email: data.email });
        showAlert('Account created! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else {
        showAlert(data.message || 'Registration failed', 'danger');
        registerBtn.disabled = false;
        registerBtn.innerHTML = 'Create Account';
      }
    } catch (err) {
      showAlert('Server error. Please try again.', 'danger');
      registerBtn.disabled = false;
      registerBtn.innerHTML = 'Create Account';
    }
  });
}

function showAlert(message, type) {
  const existing = document.querySelector('.register-alert');
  if (existing) existing.remove();

  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} register-alert mt-3`;
  alertDiv.textContent = message;
  form.after(alertDiv);
  setTimeout(() => alertDiv.remove(), 4000);
}