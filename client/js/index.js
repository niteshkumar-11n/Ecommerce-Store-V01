// ===== HOME PAGE - index.js =====
document.addEventListener('DOMContentLoaded', async () => {
  loadFeatured();
  loadTrending();
  loadLatest();
});

// Load Featured Products
async function loadFeatured() {
  const container = document.getElementById('featured-products');
  if (!container) return;
  showSkeletons(container, 4);
  try {
    const res = await fetch(`${API_URL}/products?featured=true&limit=4`);
    const data = await res.json();
    renderProductCards(container, data.products || []);
  } catch (err) { container.innerHTML = errorMsg(); }
}

// Load Trending Products
async function loadTrending() {
  const container = document.getElementById('trending-products');
  if (!container) return;
  showSkeletons(container, 4);
  try {
    const res = await fetch(`${API_URL}/products?trending=true&limit=4`);
    const data = await res.json();
    renderProductCards(container, data.products || []);
  } catch (err) { container.innerHTML = errorMsg(); }
}

// Load Latest Products
async function loadLatest() {
  const container = document.getElementById('latest-products');
  if (!container) return;
  showSkeletons(container, 4);
  try {
    const res = await fetch(`${API_URL}/products?limit=4`);
    const data = await res.json();
    renderProductCards(container, data.products || []);
  } catch (err) { container.innerHTML = errorMsg(); }
}

// Render product cards
function renderProductCards(container, products) {
  if (products.length === 0) {
    container.innerHTML = '<div class="col-12 text-center py-4"><p style="color:var(--muted);">No products found.</p></div>';
    return;
  }
  container.innerHTML = products.map((p, i) => {
    const discounted = getDiscountedPrice(p.price, p.discount);
    return `
    <div class="col-lg-3 col-md-4 col-sm-6 animate-fade-in" style="animation-delay:${i * 0.1}s;opacity:0;">
      <div class="card product-card h-100">
        <div class="position-relative">
          <img src="${p.image}" class="card-img-top" alt="${p.name}">
          ${p.discount > 0 ? `<span class="discount-badge">${p.discount}% OFF</span>` : ''}
          ${!isAdmin() ? `<button class="wishlist-btn" onclick="toggleWishlist('${p._id}', this)" title="Add to Wishlist"><i class="bi bi-heart"></i></button>` : ''}
        </div>
        <div class="card-body d-flex flex-column">
          <span class="category-badge mb-2">${p.category}</span>
          <h5 class="card-title mb-1">${p.name}</h5>
          <p class="brand-text">${p.brand || ''}</p>
          <div class="mb-2">
            <span class="rating-stars">${starRating(p.rating)}</span>
            <span class="rating-count">(${p.numReviews})</span>
          </div>
          <div class="price-section mb-3">
            <span class="price-tag">${formatPrice(discounted)}</span>
            ${p.discount > 0 ? `<span class="original-price">${formatPrice(p.price)}</span>` : ''}
          </div>
          <div class="mt-auto d-grid gap-2">
            <a href="product.html?id=${p._id}" class="btn btn-outline-primary btn-sm"><i class="bi bi-eye"></i> View Details</a>
            ${!isAdmin() ? `<button class="btn btn-success btn-sm" onclick='handleAddToCart(this, ${JSON.stringify({_id:p._id, name:p.name, price:discounted, image:p.image})})'><i class="bi bi-cart-plus"></i> Add to Cart</button>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }).join('');
}

// Add to cart handler
function handleAddToCart(btn, product) {
  addToCart(product);
  btn.innerHTML = '<i class="bi bi-check-circle-fill"></i> Added!';
  btn.classList.replace('btn-success', 'btn-outline-success');
  showToast(product.name + ' added to cart!');
  setTimeout(() => {
    btn.innerHTML = '<i class="bi bi-cart-plus"></i> Add to Cart';
    btn.classList.replace('btn-outline-success', 'btn-success');
  }, 1500);
}

// Wishlist toggle
async function toggleWishlist(productId, btn) {
  if (!getToken()) { showToast('Please login to add to wishlist', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/wishlist`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ productId }) });
    if (res.ok) {
      btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
      btn.classList.add('active');
      showToast('Added to wishlist!');
    } else {
      showToast('Already in wishlist', 'warning');
    }
  } catch (err) { showToast('Error', 'error'); }
}

// Skeleton loader
function showSkeletons(container, count) {
  container.innerHTML = Array(count).fill('').map(() => `
    <div class="col-lg-3 col-md-4 col-sm-6"><div class="card h-100"><div class="skeleton" style="height:240px;"></div><div class="card-body"><div class="skeleton mb-2" style="height:14px;width:60%;"></div><div class="skeleton mb-2" style="height:20px;width:80%;"></div><div class="skeleton mb-3" style="height:24px;width:50%;"></div><div class="skeleton" style="height:38px;"></div></div></div></div>
  `).join('');
}

function errorMsg() {
  return '<div class="col-12 text-center py-5"><i class="bi bi-wifi-off" style="font-size:3rem;color:var(--muted);"></i><p class="mt-3" style="color:var(--muted);">Unable to load. Make sure the server is running.</p><button class="btn btn-outline-primary mt-2" onclick="location.reload()"><i class="bi bi-arrow-clockwise"></i> Retry</button></div>';
}