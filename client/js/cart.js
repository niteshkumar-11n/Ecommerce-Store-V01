// ===== CART PAGE - cart.js =====
const GST_RATE = 0.18;
const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_CHARGE = 49;
const COUPONS = { 'SHOP10': 10, 'SAVE20': 20, 'FIRST50': 50 };

let appliedCoupon = null;

document.addEventListener('DOMContentLoaded', () => {
  if (isAdmin()) {
    document.getElementById('cart-body').innerHTML = `<tr><td colspan="6" class="text-center py-5"><i class="bi bi-shield-lock" style="font-size:3rem;color:var(--primary);"></i><h4 class="mt-3">Admin Mode</h4><p style="color:var(--muted);">Admin accounts cannot purchase products.<br>Please use a customer account to shop.</p><a href="profile.html" class="btn btn-primary mt-2"><i class="bi bi-speedometer2"></i> Go to Dashboard</a></td></tr>`;
    document.getElementById('cart-summary').style.display = 'none';
    return;
  }
  renderCart();
});

function renderCart() {
  const cart = getCart();
  const body = document.getElementById('cart-body');
  const summaryEl = document.getElementById('cart-summary');
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="text-center py-5"><i class="bi bi-cart-x" style="font-size:3rem;color:var(--muted);"></i><p class="mt-3" style="color:var(--muted);">Your cart is empty</p><a href="products.html" class="btn btn-primary mt-3"><i class="bi bi-grid"></i> Shop Now</a></td></tr>`;
    if (summaryEl) summaryEl.style.display = 'none';
    if (checkoutBtn) checkoutBtn.classList.add('disabled');
    return;
  }

  if (summaryEl) summaryEl.style.display = 'block';

  let subtotal = 0;
  body.innerHTML = cart.map((p, i) => {
    const total = p.price * p.quantity;
    subtotal += total;
    return `<tr>
      <td style="padding-left:1.5rem;"><img src="${p.image}" width="70" height="70" style="object-fit:cover;" class="rounded" alt="${p.name}"></td>
      <td style="font-weight:600;">${p.name}</td>
      <td>${formatPrice(p.price)}</td>
      <td><div class="d-inline-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary btn-sm" onclick="updateQty(${i},-1)" style="width:32px;height:32px;padding:0;">−</button>
        <span style="font-weight:700;min-width:24px;text-align:center;">${p.quantity}</span>
        <button class="btn btn-outline-secondary btn-sm" onclick="updateQty(${i},1)" style="width:32px;height:32px;padding:0;">+</button>
      </div></td>
      <td><span class="price-tag" style="font-size:1rem;">${formatPrice(total)}</span></td>
      <td><button class="btn btn-outline-secondary btn-sm" onclick="removeItem(${i})" style="color:var(--danger);border-color:rgba(255,107,107,.3);"><i class="bi bi-trash3"></i></button></td>
    </tr>`;
  }).join('');

  // Calculate totals
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const gst = Math.round(subtotal * GST_RATE);
  let discount = 0;
  if (appliedCoupon && COUPONS[appliedCoupon]) {
    discount = Math.round(subtotal * COUPONS[appliedCoupon] / 100);
  }
  const grandTotal = subtotal + gst + delivery - discount;

  // Update summary
  document.getElementById('subtotal').textContent = formatPrice(subtotal);
  document.getElementById('gst').textContent = formatPrice(gst);
  document.getElementById('delivery').textContent = delivery === 0 ? 'FREE' : formatPrice(delivery);
  document.getElementById('discountAmount').textContent = discount > 0 ? `-${formatPrice(discount)}` : '₹0';
  document.getElementById('grandTotal').textContent = formatPrice(grandTotal);

  if (checkoutBtn) checkoutBtn.classList.remove('disabled');
}

function updateQty(index, change) {
  const cart = getCart();
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

function removeItem(index) {
  const cart = getCart();
  const name = cart[index].name;
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
  showToast(name + ' removed', 'error');
}

// Coupon code
document.getElementById('applyCoupon')?.addEventListener('click', () => {
  const code = document.getElementById('couponInput')?.value.trim().toUpperCase();
  if (!code) { showToast('Enter a coupon code', 'warning'); return; }
  if (COUPONS[code]) {
    appliedCoupon = code;
    showToast(`Coupon applied! ${COUPONS[code]}% discount`);
    document.getElementById('couponInput').disabled = true;
    document.getElementById('applyCoupon').textContent = 'Applied ✓';
    document.getElementById('applyCoupon').disabled = true;
    renderCart();
  } else {
    showToast('Invalid coupon code', 'error');
  }
});