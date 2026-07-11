// ===== PRODUCTS PAGE - products.js =====
let allProducts = [];
let currentPage = 1;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupFilters();
});

async function loadProducts() {
  const container = document.getElementById('productsContainer');
  if (!container) return;

  // Build query
  const keyword = document.getElementById('searchInput')?.value || '';
  const category = document.getElementById('categoryFilter')?.value || 'all';
  const sort = document.getElementById('sortFilter')?.value || '';
  const minPrice = document.getElementById('minPrice')?.value || '';
  const maxPrice = document.getElementById('maxPrice')?.value || '';

  let url = `${API_URL}/products?page=${currentPage}&limit=9`;
  if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
  if (category && category !== 'all') url += `&category=${category}`;
  if (sort) url += `&sort=${sort}`;
  if (minPrice) url += `&minPrice=${minPrice}`;
  if (maxPrice) url += `&maxPrice=${maxPrice}`;

  // Show skeletons
  container.innerHTML = Array(6).fill('').map(() => `
    <div class="col-md-4 col-sm-6"><div class="card h-100"><div class="skeleton" style="height:240px;"></div><div class="card-body"><div class="skeleton mb-2" style="height:14px;width:60%;"></div><div class="skeleton mb-2" style="height:20px;width:80%;"></div><div class="skeleton" style="height:38px;"></div></div></div></div>
  `).join('');

  try {
    const res = await fetch(url);
    const data = await res.json();
    allProducts = data.products || [];
    totalPages = data.pages || 1;
    currentPage = data.page || 1;
    renderProducts(allProducts);
    renderPagination();
    // Update result count
    const countEl = document.getElementById('resultCount');
    if (countEl) countEl.textContent = `${data.total || 0} products found`;
  } catch (err) {
    container.innerHTML = '<div class="col-12 text-center py-5"><i class="bi bi-wifi-off" style="font-size:3rem;color:var(--muted);"></i><p class="mt-3" style="color:var(--muted);">Unable to load products.</p></div>';
  }
}

function renderProducts(products) {
  const container = document.getElementById('productsContainer');
  if (products.length === 0) {
    container.innerHTML = '<div class="col-12 text-center py-5"><i class="bi bi-search" style="font-size:3rem;color:var(--muted);"></i><p class="mt-3" style="color:var(--muted);">No products found.</p></div>';
    return;
  }
  container.innerHTML = products.map((p, i) => {
    const discounted = getDiscountedPrice(p.price, p.discount);
    return `
    <div class="col-md-4 col-sm-6 animate-fade-in" style="animation-delay:${i * 0.06}s;opacity:0;">
      <div class="card product-card h-100">
        <div class="position-relative">
          <img src="${p.image}" class="card-img-top" alt="${p.name}">
          ${p.discount > 0 ? `<span class="discount-badge">${p.discount}% OFF</span>` : ''}
          ${!isAdmin() ? `<button class="wishlist-btn" onclick="toggleWishlist('${p._id}', this)"><i class="bi bi-heart"></i></button>` : ''}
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

function renderPagination() {
  const container = document.getElementById('pagination');
  if (!container || totalPages <= 1) { if (container) container.innerHTML = ''; return; }
  let html = '<nav><ul class="pagination justify-content-center">';
  html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" href="#" onclick="goToPage(${currentPage - 1})">‹</a></li>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<li class="page-item ${i === currentPage ? 'active' : ''}"><a class="page-link" href="#" onclick="goToPage(${i})">${i}</a></li>`;
  }
  html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" href="#" onclick="goToPage(${currentPage + 1})">›</a></li>`;
  html += '</ul></nav>';
  container.innerHTML = html;
}

function goToPage(page) {
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  loadProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupFilters() {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    let timer;
    searchInput.addEventListener('keyup', () => { clearTimeout(timer); timer = setTimeout(() => { currentPage = 1; loadProducts(); }, 400); });
  }
  ['categoryFilter', 'sortFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => { currentPage = 1; loadProducts(); });
  });
  const priceBtn = document.getElementById('applyPrice');
  if (priceBtn) priceBtn.addEventListener('click', () => { currentPage = 1; loadProducts(); });
}

function handleAddToCart(btn, product) {
  addToCart(product);
  btn.innerHTML = '<i class="bi bi-check-circle-fill"></i> Added!';
  btn.classList.replace('btn-success', 'btn-outline-success');
  showToast(product.name + ' added to cart!');
  setTimeout(() => { btn.innerHTML = '<i class="bi bi-cart-plus"></i> Add to Cart'; btn.classList.replace('btn-outline-success', 'btn-success'); }, 1500);
}

async function toggleWishlist(productId, btn) {
  if (!getToken()) { showToast('Please login first', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/wishlist`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ productId }) });
    if (res.ok) { btn.innerHTML = '<i class="bi bi-heart-fill"></i>'; showToast('Added to wishlist!'); }
    else { showToast('Already in wishlist', 'warning'); }
  } catch (err) { showToast('Error', 'error'); }
}
