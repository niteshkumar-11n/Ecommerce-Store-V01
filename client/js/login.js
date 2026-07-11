// Redirect if already logged in
if (getToken()) {
  window.location.href = 'index.html';
}

const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const togglePassword = document.getElementById('togglePassword');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

// Toggle password visibility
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

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      showAlert('Please fill in all fields', 'danger');
      return;
    }

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Logging in...';

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok) {
        setAuth(data.token, { _id: data._id, name: data.name, email: data.email });
        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else {
        showAlert(data.message || 'Invalid credentials', 'danger');
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Login';
      }
    } catch (err) {
      showAlert('Server error. Please try again.', 'danger');
      loginBtn.disabled = false;
      loginBtn.innerHTML = 'Login';
    }
  });
}

function showAlert(message, type) {
  // Remove existing alerts
  const existing = document.querySelector('.login-alert');
  if (existing) existing.remove();

  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type} login-alert mt-3`;
  alertDiv.textContent = message;
  loginForm.after(alertDiv);
  setTimeout(() => alertDiv.remove(), 4000);
}
