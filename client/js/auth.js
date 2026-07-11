// ===== SHOPEASE - SHARED UTILITIES =====
const API_URL = 'http://localhost:5000/api';

// ===== AUTH HELPERS =====
function getToken() { return localStorage.getItem('token'); }
function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}
function setAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}
function isAdmin() {
  const u = getUser();
  return u && u.role === 'admin';
}
function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` };
}

// ===== CART HELPERS (blocked for admin) =====
function getCart() {
  if (isAdmin()) return []; // Admin cannot have cart
  const c = localStorage.getItem('cart');
  return c ? JSON.parse(c) : [];
}
function saveCart(cart) {
  if (isAdmin()) return; // Admin cannot save cart
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}
function addToCart(product, quantity = 1) {
  if (isAdmin()) {
    showToast('Admin accounts cannot purchase products. Use a customer account.', 'warning');
    return;
  }
  const cart = getCart();
  const existing = cart.find(item => item._id === product._id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ ...product, quantity });
  }
  saveCart(cart);
}

// ===== CART BADGE =====
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  if (isAdmin()) {
    badges.forEach(badge => badge.style.display = 'none');
    return;
  }
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  });
}

// ===== NAV AUTH UPDATE =====
function updateNavAuth() {
  const user = getUser();
  document.querySelectorAll('.nav-login-link').forEach(el => el.style.display = user ? 'none' : 'block');
  document.querySelectorAll('.nav-register-link').forEach(el => el.style.display = user ? 'none' : 'block');
  document.querySelectorAll('.nav-user-dropdown').forEach(el => el.style.display = user ? 'block' : 'none');
  document.querySelectorAll('.nav-user-name').forEach(el => { if (user) el.textContent = user.name; });
  // Show admin link if admin
  document.querySelectorAll('.nav-admin-link').forEach(el => el.style.display = (user && user.role === 'admin') ? 'block' : 'none');
  // Hide cart nav link for admin
  if (isAdmin()) {
    document.querySelectorAll('.nav-cart-link').forEach(el => el.style.display = 'none');
  }
}

// ===== ADMIN PURCHASE RESTRICTION =====
// Hides all purchase-related buttons & elements for admin users
function applyAdminRestrictions() {
  if (!isAdmin()) return;

  // Hide all "Add to Cart" and "Buy Now" buttons
  setTimeout(() => {
    document.querySelectorAll('.btn-add-cart, .btn-buy-now, #addToCartBtn, #buyNowBtn').forEach(el => {
      el.style.display = 'none';
    });

    // Hide cart link in navbar
    document.querySelectorAll('a[href="cart.html"]').forEach(el => {
      el.closest('li')?.style && (el.closest('li').style.display = 'none');
      // For standalone links (not in li)
      if (!el.closest('li')) el.style.display = 'none';
    });

    // Hide checkout buttons
    document.querySelectorAll('a[href="checkout.html"], #checkoutBtn').forEach(el => {
      el.style.display = 'none';
    });

    // Hide wishlist buttons on product cards
    document.querySelectorAll('.wishlist-btn').forEach(el => {
      el.style.display = 'none';
    });

    // Add admin mode indicator if on product pages
    const quantityControl = document.querySelector('.quantity-control');
    if (quantityControl) quantityControl.style.display = 'none';
  }, 500); // Small delay to let dynamic content load first
}

// ===== TOAST NOTIFICATION =====
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  const iconColor = type === 'success' ? 'var(--accent)' : type === 'error' ? 'var(--danger)' : 'var(--warning)';
  const icon = type === 'success' ? 'bi-check-circle-fill' : type === 'error' ? 'bi-x-circle-fill' : 'bi-exclamation-triangle-fill';
  toast.style.borderColor = iconColor;
  toast.innerHTML = `<i class="bi ${icon}" style="color:${iconColor};"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 3000);
}

// ===== PRICE FORMATTER =====
function formatPrice(price) { return '₹' + Number(price).toLocaleString('en-IN'); }
function getDiscountedPrice(price, discount) { return Math.round(price - (price * discount / 100)); }

// ===== STAR RATING HTML =====
function starRating(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ===== INIT ON ALL PAGES =====
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  updateNavAuth();
  applyAdminRestrictions();
});
