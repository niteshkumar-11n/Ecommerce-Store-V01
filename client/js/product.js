// ===== PRODUCT DETAIL PAGE - product.js =====
let currentProduct = null;
let quantity = 1;

document.addEventListener('DOMContentLoaded', async () => {
  const productId = new URLSearchParams(window.location.search).get('id');
  if (!productId) { showNotFound(); return; }

  try {
    const res = await fetch(`${API_URL}/products/${productId}`);
    if (!res.ok) throw new Error();
    currentProduct = await res.json();
    renderProduct();
    loadRelated();
    // Hide purchase buttons for admin
    if (isAdmin()) {
      document.getElementById('addToCartBtn')?.parentElement && (document.getElementById('addToCartBtn').style.display = 'none');
      document.getElementById('buyNowBtn')?.parentElement && (document.getElementById('buyNowBtn').style.display = 'none');
      const qtyCtrl = document.querySelector('.quantity-control');
      if (qtyCtrl) qtyCtrl.style.display = 'none';
      const qtyLabel = qtyCtrl?.previousElementSibling;
      if (qtyLabel) qtyLabel.style.display = 'none';
      // Show admin mode badge
      const priceSection = document.getElementById('product-price');
      if (priceSection) priceSection.insertAdjacentHTML('afterend', '<div class="mt-3"><span class="badge bg-warning text-dark" style="font-size:.9rem;padding:8px 16px;"><i class="bi bi-shield-lock"></i> Admin Mode — Purchase disabled</span></div>');
    }
  } catch (err) { showNotFound(); }
});

function renderProduct() {
  const p = currentProduct;
  const discounted = getDiscountedPrice(p.price, p.discount);

  document.getElementById('product-img').src = p.image;
  document.getElementById('product-img').alt = p.name;
  document.getElementById('product-name').textContent = p.name;
  document.getElementById('product-brand').textContent = p.brand || '';
  document.getElementById('product-category').textContent = p.category;
  document.getElementById('product-description').textContent = p.description;
  document.getElementById('product-specs').textContent = p.specifications || 'N/A';

  // Price with discount
  const priceEl = document.getElementById('product-price');
  priceEl.innerHTML = `<span class="price-tag">${formatPrice(discounted)}</span>`;
  if (p.discount > 0) {
    priceEl.innerHTML += ` <span class="original-price">${formatPrice(p.price)}</span> <span class="discount-badge-inline">${p.discount}% OFF</span>`;
  }

  // Rating
  document.getElementById('product-rating').innerHTML = `<span class="rating-stars">${starRating(p.rating)}</span> <span class="rating-count">(${p.rating} • ${p.numReviews} reviews)</span>`;

  // Stock
  const stockEl = document.getElementById('product-stock');
  stockEl.textContent = p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock';
  stockEl.className = p.stock > 0 ? 'badge bg-success' : 'badge bg-danger';

  document.title = `${p.name} | ShopEase`;

  // Thumbnails
  const thumbContainer = document.getElementById('product-thumbnails');
  if (thumbContainer && p.images && p.images.length > 1) {
    thumbContainer.innerHTML = p.images.map((img, i) =>
      `<img src="${img}" class="product-thumb ${i === 0 ? 'active' : ''}" onclick="changeMainImage('${img}', this)" alt="View ${i + 1}">`
    ).join('');
  }

  // Reviews
  renderReviews(p.reviews || []);
}

function changeMainImage(src, thumb) {
  document.getElementById('product-img').src = src;
  document.querySelectorAll('.product-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

// Quantity controls
document.getElementById('plus')?.addEventListener('click', () => {
  if (currentProduct && quantity < currentProduct.stock) { quantity++; document.getElementById('quantity').textContent = quantity; }
});
document.getElementById('minus')?.addEventListener('click', () => {
  if (quantity > 1) { quantity--; document.getElementById('quantity').textContent = quantity; }
});

// Add to Cart
document.getElementById('addToCartBtn')?.addEventListener('click', () => {
  if (!currentProduct) return;
  const discounted = getDiscountedPrice(currentProduct.price, currentProduct.discount);
  addToCart({ _id: currentProduct._id, name: currentProduct.name, price: discounted, image: currentProduct.image }, quantity);
  const btn = document.getElementById('addToCartBtn');
  btn.innerHTML = '<i class="bi bi-check-circle-fill"></i> Added!';
  btn.classList.replace('btn-success', 'btn-outline-success');
  showToast(`${currentProduct.name} added to cart!`);
  setTimeout(() => { btn.innerHTML = '<i class="bi bi-cart-plus-fill"></i> Add to Cart'; btn.classList.replace('btn-outline-success', 'btn-success'); }, 2000);
});

// Buy Now
document.getElementById('buyNowBtn')?.addEventListener('click', () => {
  if (!currentProduct) return;
  if (isAdmin()) { showToast('Admin accounts cannot purchase products.', 'warning'); return; }
  const discounted = getDiscountedPrice(currentProduct.price, currentProduct.discount);
  addToCart({ _id: currentProduct._id, name: currentProduct.name, price: discounted, image: currentProduct.image }, quantity);
  window.location.href = 'checkout.html';
});

// Reviews
function renderReviews(reviews) {
  const container = document.getElementById('reviews-container');
  if (!container) return;
  if (reviews.length === 0) {
    container.innerHTML = '<p style="color:var(--muted);">No reviews yet. Be the first to review!</p>';
    return;
  }
  container.innerHTML = reviews.map(r => `
    <div class="review-card mb-3">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong><i class="bi bi-person-circle"></i> ${r.user?.name || 'User'}</strong>
        <span class="rating-stars" style="font-size:.85rem;">${starRating(r.rating)}</span>
      </div>
      <p class="mb-1" style="color:var(--muted);">${r.comment}</p>
      <small style="color:var(--muted);">${new Date(r.createdAt).toLocaleDateString()}</small>
    </div>
  `).join('');
}

// Submit Review
document.getElementById('reviewForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!getToken()) { showToast('Please login to review', 'error'); return; }
  const rating = document.getElementById('reviewRating').value;
  const comment = document.getElementById('reviewComment').value.trim();
  if (!rating || !comment) { showToast('Please fill all fields', 'error'); return; }

  try {
    const res = await fetch(`${API_URL}/products/${currentProduct._id}/reviews`, {
      method: 'POST', headers: authHeaders(), body: JSON.stringify({ rating: Number(rating), comment })
    });
    const data = await res.json();
    if (res.ok) { showToast('Review submitted!'); location.reload(); }
    else { showToast(data.message, 'error'); }
  } catch (err) { showToast('Error submitting review', 'error'); }
});

// Related Products
async function loadRelated() {
  const container = document.getElementById('related-products');
  if (!container || !currentProduct) return;
  try {
    const res = await fetch(`${API_URL}/products?category=${currentProduct.category}&limit=4`);
    const data = await res.json();
    const related = (data.products || []).filter(p => p._id !== currentProduct._id).slice(0, 4);
    if (related.length === 0) { container.parentElement.style.display = 'none'; return; }
    container.innerHTML = related.map(p => {
      const d = getDiscountedPrice(p.price, p.discount);
      return `<div class="col-md-3 col-sm-6"><div class="card product-card h-100"><img src="${p.image}" class="card-img-top" alt="${p.name}"><div class="card-body"><h6>${p.name}</h6><span class="price-tag" style="font-size:1rem;">${formatPrice(d)}</span><div class="mt-2"><a href="product.html?id=${p._id}" class="btn btn-outline-primary btn-sm w-100">View</a></div></div></div></div>`;
    }).join('');
  } catch (err) { container.parentElement.style.display = 'none'; }
}

function showNotFound() {
  const main = document.querySelector('.product-detail-section');
  if (main) main.innerHTML = '<div class="text-center py-5"><i class="bi bi-emoji-frown" style="font-size:4rem;color:var(--muted);"></i><h3 class="mt-3">Product not found</h3><a href="products.html" class="btn btn-primary mt-3">Browse Products</a></div>';
}