// ===== CHECKOUT PAGE - checkout.js =====
document.addEventListener('DOMContentLoaded', () => {
  if (!getUser()) { alert('Please login to checkout'); window.location.href = 'login.html'; return; }
  if (isAdmin()) { alert('Admin accounts cannot place orders. Use a customer account.'); window.location.href = 'profile.html'; return; }
  const cart = getCart();
  if (cart.length === 0) { window.location.href = 'cart.html'; return; }

  renderOrderSummary(cart);
  setupPaymentTabs();
});

function renderOrderSummary(cart) {
  const body = document.getElementById('order-summary-body');
  let subtotal = 0;
  cart.forEach(item => {
    const t = item.price * item.quantity;
    subtotal += t;
    body.innerHTML += `<tr><td style="font-weight:500;">${item.name}</td><td class="text-center">${item.quantity}</td><td>${formatPrice(t)}</td></tr>`;
  });

  const gst = Math.round(subtotal * 0.18);
  const delivery = subtotal >= 999 ? 0 : 49;
  const total = subtotal + gst + delivery;

  document.getElementById('order-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('order-gst').textContent = formatPrice(gst);
  document.getElementById('order-delivery').textContent = delivery === 0 ? 'FREE' : formatPrice(delivery);
  document.getElementById('order-total').textContent = formatPrice(total);
}

function setupPaymentTabs() {
  document.querySelectorAll('.payment-option').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.payment-option').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      document.getElementById('paymentMethod').value = this.dataset.method;
    });
  });
}

// Submit order
document.getElementById('checkoutForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cart = getCart();
  const btn = document.getElementById('placeOrderBtn');

  const orderItems = cart.map(item => ({ name: item.name, quantity: item.quantity, image: item.image, price: item.price, product: item._id }));
  const shippingAddress = {
    fullName: document.getElementById('fullName').value.trim(),
    address: document.getElementById('address').value.trim(),
    city: document.getElementById('city').value.trim(),
    state: document.getElementById('state')?.value.trim() || '',
    postalCode: document.getElementById('postalCode').value.trim(),
    country: document.getElementById('country').value.trim(),
    phone: document.getElementById('phone')?.value.trim() || ''
  };

  const paymentMethod = document.getElementById('paymentMethod').value || 'cod';
  let subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.18);
  const deliveryCharge = subtotal >= 999 ? 0 : 49;
  const totalPrice = subtotal + gst + deliveryCharge;

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Placing Order...';

  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ orderItems, shippingAddress, paymentMethod, subtotal, gst, deliveryCharge, totalPrice })
    });
    const data = await res.json();

    if (res.ok) {
      localStorage.removeItem('cart');
      updateCartBadge();
      document.querySelector('.checkout-container').innerHTML = `
        <div class="text-center py-5 order-success">
          <i class="bi bi-check-circle-fill"></i>
          <h2 class="mt-4" style="font-weight:800;">Order Placed Successfully!</h2>
          <p style="color:var(--muted);">Order ID: <code style="color:var(--primary);">${data._id}</code></p>
          <p style="color:var(--muted);">Payment: ${paymentMethod.toUpperCase()} | Status: ${data.status}</p>
          <p style="color:var(--muted);">Thank you for shopping with ShopEase!</p>
          <div class="mt-4 d-flex gap-3 justify-content-center">
            <a href="index.html" class="btn btn-primary px-4"><i class="bi bi-house-door"></i> Home</a>
            <a href="profile.html" class="btn btn-outline-primary px-4"><i class="bi bi-box"></i> My Orders</a>
          </div>
        </div>`;
    } else {
      showToast(data.message || 'Order failed', 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="bi bi-bag-check-fill"></i> Place Order';
    }
  } catch (err) {
    showToast('Server error', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-bag-check-fill"></i> Place Order';
  }
});
