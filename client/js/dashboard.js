// ===== DASHBOARD - dashboard.js =====
// Handles: User Profile, My Orders, Wishlist, Admin Panel

document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (!user) { window.location.href = 'login.html'; return; }

  // Load profile
  loadProfile();

  // Tab navigation
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      document.getElementById(this.dataset.tab)?.classList.add('active');

      // Load data for tab
      if (this.dataset.tab === 'orders') loadMyOrders();
      if (this.dataset.tab === 'wishlist') loadWishlist();
      if (this.dataset.tab === 'admin-dashboard') loadAdminDashboard();
      if (this.dataset.tab === 'admin-products') loadAdminProducts();
      if (this.dataset.tab === 'admin-orders') loadAdminOrders();
      if (this.dataset.tab === 'admin-users') loadAdminUsers();
    });
  });
});

// ===== USER PROFILE =====
async function loadProfile() {
  try {
    const res = await fetch(`${API_URL}/auth/profile`, { headers: authHeaders() });
    const user = await res.json();
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileEmail').textContent = user.email;
    document.getElementById('profilePhone').textContent = user.phone || 'Not set';
    document.getElementById('profileRole').textContent = user.role;
    document.getElementById('editName').value = user.name;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPhone').value = user.phone || '';
    document.getElementById('editAddress').value = user.address || '';
  } catch (err) {}
}

// Update Profile
document.getElementById('updateProfileForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const res = await fetch(`${API_URL}/auth/profile`, {
      method: 'PUT', headers: authHeaders(),
      body: JSON.stringify({ name: document.getElementById('editName').value, email: document.getElementById('editEmail').value, phone: document.getElementById('editPhone').value, address: document.getElementById('editAddress').value })
    });
    const data = await res.json();
    if (res.ok) { setAuth(data.token, data); showToast('Profile updated!'); loadProfile(); }
    else showToast(data.message, 'error');
  } catch (err) { showToast('Error', 'error'); }
});

// Change Password
document.getElementById('changePasswordForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cur = document.getElementById('currentPassword').value;
  const newP = document.getElementById('newPassword').value;
  const conf = document.getElementById('confirmNewPassword').value;
  if (newP !== conf) { showToast('Passwords do not match', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/auth/password`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ currentPassword: cur, newPassword: newP }) });
    const data = await res.json();
    if (res.ok) { showToast('Password changed!'); e.target.reset(); }
    else showToast(data.message, 'error');
  } catch (err) { showToast('Error', 'error'); }
});

// ===== MY ORDERS =====
async function loadMyOrders() {
  const container = document.getElementById('ordersContainer');
  if (!container) return;
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const res = await fetch(`${API_URL}/orders/myorders`, { headers: authHeaders() });
    const orders = await res.json();
    if (orders.length === 0) { container.innerHTML = '<p style="color:var(--muted);">No orders yet.</p>'; return; }
    container.innerHTML = orders.map(o => `
      <div class="card mb-3 p-3">
        <div class="d-flex justify-content-between flex-wrap gap-2">
          <div><strong>Order #${o._id.slice(-8)}</strong><br><small style="color:var(--muted);">${new Date(o.createdAt).toLocaleDateString()}</small></div>
          <div><span class="badge ${getStatusClass(o.status)}">${o.status}</span></div>
          <div><span class="price-tag" style="font-size:1rem;">${formatPrice(o.totalPrice)}</span></div>
        </div>
        <div class="mt-2">${o.orderItems.map(i => `<small>${i.name} × ${i.quantity}</small>`).join(' | ')}</div>
      </div>
    `).join('');
  } catch (err) { container.innerHTML = '<p style="color:var(--danger);">Error loading orders.</p>'; }
}

function getStatusClass(status) {
  const classes = { Pending: 'bg-warning text-dark', Processing: 'bg-info', Shipped: 'bg-primary', Delivered: 'bg-success', Cancelled: 'bg-danger' };
  return classes[status] || 'bg-secondary';
}

// ===== WISHLIST =====
async function loadWishlist() {
  const container = document.getElementById('wishlistContainer');
  if (!container) return;
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const res = await fetch(`${API_URL}/wishlist`, { headers: authHeaders() });
    const items = await res.json();
    if (items.length === 0) { container.innerHTML = '<p style="color:var(--muted);">Your wishlist is empty.</p>'; return; }
    container.innerHTML = '<div class="row g-3">' + items.map(w => {
      const p = w.product;
      if (!p) return '';
      return `<div class="col-md-4"><div class="card p-3"><div class="d-flex gap-3"><img src="${p.image}" width="80" height="80" style="object-fit:cover;border-radius:8px;"><div><h6 class="mb-1">${p.name}</h6><span class="price-tag" style="font-size:1rem;">${formatPrice(p.price)}</span><div class="mt-2"><button class="btn btn-danger btn-sm" onclick="removeWishlistItem('${w._id}')"><i class="bi bi-trash3"></i></button></div></div></div></div></div>`;
    }).join('') + '</div>';
  } catch (err) { container.innerHTML = '<p style="color:var(--danger);">Error loading wishlist.</p>'; }
}

async function removeWishlistItem(id) {
  try {
    await fetch(`${API_URL}/wishlist/${id}`, { method: 'DELETE', headers: authHeaders() });
    showToast('Removed from wishlist');
    loadWishlist();
  } catch (err) { showToast('Error', 'error'); }
}

// ===== ADMIN: DASHBOARD =====
async function loadAdminDashboard() {
  try {
    const [productsRes, ordersRes, usersRes] = await Promise.all([
      fetch(`${API_URL}/products?limit=999`), fetch(`${API_URL}/orders`, { headers: authHeaders() }), fetch(`${API_URL}/users`, { headers: authHeaders() })
    ]);
    const prodData = await productsRes.json();
    const orders = await ordersRes.json();
    const users = await usersRes.json();

    document.getElementById('totalProducts').textContent = prodData.total || 0;
    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalRevenue').textContent = formatPrice(orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0));

    // Recent orders
    const recent = document.getElementById('recentOrders');
    if (recent) {
      recent.innerHTML = orders.slice(0, 5).map(o => `
        <tr><td>#${o._id.slice(-6)}</td><td>${o.user?.name || 'N/A'}</td><td>${formatPrice(o.totalPrice)}</td><td><span class="badge ${getStatusClass(o.status)}">${o.status}</span></td><td>${new Date(o.createdAt).toLocaleDateString()}</td></tr>
      `).join('');
    }
  } catch (err) {}
}

// ===== ADMIN: PRODUCTS =====
async function loadAdminProducts() {
  const container = document.getElementById('adminProductsList');
  if (!container) return;
  try {
    const res = await fetch(`${API_URL}/products?limit=999`);
    const data = await res.json();
    container.innerHTML = (data.products || []).map(p => `
      <tr>
        <td><img src="${p.image}" width="50" height="50" style="object-fit:cover;border-radius:6px;"></td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${formatPrice(p.price)}</td>
        <td>${p.stock}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteProduct('${p._id}')"><i class="bi bi-trash3"></i></button></td>
      </tr>
    `).join('');
  } catch (err) {}
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE', headers: authHeaders() });
    showToast('Product deleted');
    loadAdminProducts();
  } catch (err) { showToast('Error', 'error'); }
}

// Add Product Form
document.getElementById('addProductForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  try {
    const res = await fetch(`${API_URL}/products`, { method: 'POST', headers: { 'Authorization': `Bearer ${getToken()}` }, body: form });
    if (res.ok) { showToast('Product added!'); e.target.reset(); loadAdminProducts(); }
    else { const d = await res.json(); showToast(d.message, 'error'); }
  } catch (err) { showToast('Error', 'error'); }
});

// ===== ADMIN: ORDERS =====
async function loadAdminOrders() {
  const container = document.getElementById('adminOrdersList');
  if (!container) return;
  try {
    const res = await fetch(`${API_URL}/orders`, { headers: authHeaders() });
    const orders = await res.json();
    container.innerHTML = orders.map(o => `
      <tr>
        <td>#${o._id.slice(-6)}</td>
        <td>${o.user?.name || 'N/A'}</td>
        <td>${formatPrice(o.totalPrice)}</td>
        <td><select class="form-select form-select-sm" style="width:auto;display:inline-block;" onchange="updateOrderStatus('${o._id}', this.value)">
          ${['Pending','Processing','Shipped','Delivered','Cancelled'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></td>
        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
      </tr>
    `).join('');
  } catch (err) {}
}

async function updateOrderStatus(id, status) {
  try {
    await fetch(`${API_URL}/orders/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }) });
    showToast('Order status updated');
  } catch (err) { showToast('Error', 'error'); }
}

// ===== ADMIN: USERS =====
async function loadAdminUsers() {
  const container = document.getElementById('adminUsersList');
  if (!container) return;
  try {
    const res = await fetch(`${API_URL}/users`, { headers: authHeaders() });
    const users = await res.json();
    container.innerHTML = users.map(u => `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td><span class="badge ${u.role === 'admin' ? 'bg-primary' : 'bg-secondary'}">${u.role}</span></td>
        <td><span class="badge ${u.isBlocked ? 'bg-danger' : 'bg-success'}">${u.isBlocked ? 'Blocked' : 'Active'}</span></td>
        <td>
          ${u.role !== 'admin' ? `<button class="btn btn-warning btn-sm me-1" onclick="blockUser('${u._id}')">${u.isBlocked ? 'Unblock' : 'Block'}</button><button class="btn btn-danger btn-sm" onclick="deleteUser('${u._id}')"><i class="bi bi-trash3"></i></button>` : '<span style="color:var(--muted);">—</span>'}
        </td>
      </tr>
    `).join('');
  } catch (err) {}
}

async function blockUser(id) {
  try {
    const res = await fetch(`${API_URL}/users/${id}/block`, { method: 'PUT', headers: authHeaders() });
    const data = await res.json();
    showToast(data.message);
    loadAdminUsers();
  } catch (err) { showToast('Error', 'error'); }
}

async function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  try {
    await fetch(`${API_URL}/users/${id}`, { method: 'DELETE', headers: authHeaders() });
    showToast('User deleted');
    loadAdminUsers();
  } catch (err) { showToast('Error', 'error'); }
}
