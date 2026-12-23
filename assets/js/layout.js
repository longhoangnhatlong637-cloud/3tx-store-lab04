const backToTopBtn = document.getElementById('backToTopBtn');
if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 240);
  }, { passive: true });
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Trang chi tiết: chuyển góc nhìn Mặt trước / Mặt lưng / Cạnh bên
const detailStageImg = document.getElementById('detailStageImg');
const angleButtons = document.querySelectorAll('[data-img-src]');
angleButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!detailStageImg) return;
    detailStageImg.src = btn.dataset.imgSrc;
    detailStageImg.alt = btn.dataset.imgAlt || detailStageImg.alt;
    angleButtons.forEach((b) => b.classList.replace('btn-primary-3tx', 'btn-outline-3tx'));
    btn.classList.replace('btn-outline-3tx', 'btn-primary-3tx');
  });
});

// === GIỎ HÀNG THẬT QUA LOCALSTORAGE ===
const CART_KEY = '3tx_cart_v1';

function formatVnd(n) {
  return `${Number(n || 0).toLocaleString('vi-VN')} ₫`;
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (_) {}
  return [
    {
      id: 'iphone-16-pro-256-gb-titan-tu-nhien',
      name: 'iPhone 16 Pro',
      variant: '256 GB · Titan tự nhiên',
      price: 27990000,
      qty: 1,
      image: 'assets/images/iphone-16-pro.webp'
    }
  ];
}

function updateHeaderCartBadge(items) {
  const totalQty = items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  document.querySelectorAll('a[href="cart.html"]').forEach((link) => {
    if (link.textContent.includes('Giỏ hàng')) {
      link.textContent = `Giỏ hàng (${totalQty})`;
    }
  });
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch (_) {}
  updateHeaderCartBadge(items);
}

function addItemToCart(newItem) {
  const items = getCart();
  const existing = items.find((i) => i.id === newItem.id);
  if (existing) {
    existing.qty += newItem.qty || 1;
  } else {
    items.push({ ...newItem, qty: newItem.qty || 1 });
  }
  saveCart(items);
}

updateHeaderCartBadge(getCart());

// Trang chi tiết: chọn biến thể + thêm vào giỏ
const addToCartBtn = document.getElementById('addToCartBtn');
const buyNowBtn = document.getElementById('buyNowBtn');
if (addToCartBtn) {
  let selectedStorage = '256 GB';
  let selectedPrice = 27990000;
  let selectedColor = 'Titan tự nhiên';

  document.querySelectorAll('[data-option="storage"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-option="storage"]').forEach((b) => b.classList.replace('btn-primary-3tx', 'btn-outline-3tx'));
      btn.classList.replace('btn-outline-3tx', 'btn-primary-3tx');
      selectedStorage = btn.dataset.value || selectedStorage;
      selectedPrice = Number(btn.dataset.price) || selectedPrice;
      const priceEl = document.querySelector('.fs-4.fw-bold.text-primary');
      if (priceEl) priceEl.textContent = formatVnd(selectedPrice);
    });
  });

  document.querySelectorAll('[data-option="color"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-option="color"]').forEach((b) => b.classList.replace('btn-primary-3tx', 'btn-outline-3tx'));
      btn.classList.replace('btn-outline-3tx', 'btn-primary-3tx');
      selectedColor = btn.dataset.value || selectedColor;
    });
  });

  function buildCurrentProduct() {
    return {
      id: `iphone-16-pro-${selectedStorage}-${selectedColor}`.toLowerCase().replace(/\s+/g, '-'),
      name: 'iPhone 16 Pro',
      variant: `${selectedStorage} · ${selectedColor}`,
      price: selectedPrice,
      qty: 1,
      image: 'assets/images/iphone-16-pro.webp'
    };
  }

  addToCartBtn.addEventListener('click', () => {
    addItemToCart(buildCurrentProduct());
    addToCartBtn.textContent = 'Đã thêm vào giỏ ✓';
    setTimeout(() => { addToCartBtn.textContent = 'Thêm vào giỏ'; }, 1200);
  });

  buyNowBtn?.addEventListener('click', () => {
    addItemToCart(buildCurrentProduct());
  });
}

// Trang giỏ hàng: render + tăng/giảm/xóa + tính tổng
const cartItemsList = document.getElementById('cartItemsList');
const emptyCartState = document.getElementById('emptyCartState');

function renderCart() {
  if (!cartItemsList) return;
  const items = getCart();
  const subtotalEl = document.getElementById('cartSubtotal');
  const totalEl = document.getElementById('cartTotal');

  if (items.length === 0) {
    cartItemsList.innerHTML = '';
    emptyCartState?.classList.remove('d-none');
    if (subtotalEl) subtotalEl.textContent = formatVnd(0);
    if (totalEl) totalEl.textContent = formatVnd(0);
    updateHeaderCartBadge(items);
    return;
  }

  emptyCartState?.classList.add('d-none');
  cartItemsList.innerHTML = items.map((item, idx) => `
    <div class="surface-card p-3 d-flex align-items-center justify-content-between gap-3">
      <div class="d-flex align-items-center gap-3">
        <img src="${item.image}" alt="${item.name}" style="width:68px;height:68px;object-fit:contain;" onerror="this.style.display='none';">
        <div>
          <div class="fw-bold">${item.name}</div>
          <div class="small text-secondary">${item.variant}</div>
          <div class="small fw-bold">${formatVnd(item.price)}</div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <div class="btn-group" role="group" aria-label="Điều chỉnh số lượng">
          <button type="button" class="btn btn-sm btn-outline-3tx" data-cart-dec="${idx}">−</button>
          <span class="btn btn-sm btn-light disabled text-dark">${item.qty}</span>
          <button type="button" class="btn btn-sm btn-outline-3tx" data-cart-inc="${idx}">+</button>
        </div>
        <button type="button" class="btn btn-sm btn-outline-danger" data-cart-remove="${idx}">Xóa</button>
      </div>
    </div>
  `).join('');

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (subtotalEl) subtotalEl.textContent = formatVnd(subtotal);
  if (totalEl) totalEl.textContent = formatVnd(subtotal);
  updateHeaderCartBadge(items);
}

if (cartItemsList) {
  cartItemsList.addEventListener('click', (e) => {
    const items = getCart();
    const decIdx = e.target.closest('[data-cart-dec]')?.dataset.cartDec;
    const incIdx = e.target.closest('[data-cart-inc]')?.dataset.cartInc;
    const rmIdx = e.target.closest('[data-cart-remove]')?.dataset.cartRemove;

    if (decIdx !== undefined) {
      const i = Number(decIdx);
      items[i].qty = Math.max(1, items[i].qty - 1);
      saveCart(items);
      renderCart();
    } else if (incIdx !== undefined) {
      const i = Number(incIdx);
      items[i].qty += 1;
      saveCart(items);
      renderCart();
    } else if (rmIdx !== undefined) {
      items.splice(Number(rmIdx), 1);
      saveCart(items);
      renderCart();
    }
  });

  renderCart();
}

// Tìm kiếm + bộ lọc sản phẩm (products.html)
const productGrid = document.getElementById('productGrid');
const productCols = productGrid ? Array.from(productGrid.querySelectorAll('.col')) : [];
const countEl = document.getElementById('productCount');
const emptyStateEl = document.getElementById('emptyFilterState');
const resetFilterBtn = document.getElementById('resetFilterBtn');

if (productCols.length > 0) {
  const typeInputs = Array.from(document.querySelectorAll('input[data-filter-type]'));
  const brandInputs = Array.from(document.querySelectorAll('input[data-filter-brand]'));
  const searchInputs = Array.from(document.querySelectorAll('input[type="search"][name="q"]'));

  const params = new URLSearchParams(window.location.search);
  const initType = params.get('type');
  const initBrand = params.get('brand');
  const initQuery = params.get('q') || '';

  if (initType) {
    typeInputs.forEach((cb) => {
      cb.checked = cb.dataset.filterType.toLowerCase() === initType.toLowerCase();
    });
  }
  if (initBrand) {
    brandInputs.forEach((cb) => {
      cb.checked = cb.dataset.filterBrand.toLowerCase() === initBrand.toLowerCase();
    });
  }
  if (initQuery) {
    searchInputs.forEach((input) => {
      input.value = initQuery;
    });
  }

  let rafId = null;
  let debounceTimer = null;

  function syncUrl(activeTypes, activeBrands, query) {
    const nextParams = new URLSearchParams();
    if (activeTypes.length === 1) nextParams.set('type', activeTypes[0]);
    if (activeBrands.length === 1) nextParams.set('brand', activeBrands[0]);
    if (query) nextParams.set('q', query);
    const qs = nextParams.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }

  function applyFilters() {
    const activeTypes = typeInputs.filter((cb) => cb.checked).map((cb) => cb.dataset.filterType.toLowerCase());
    const activeBrands = brandInputs.filter((cb) => cb.checked).map((cb) => cb.dataset.filterBrand.toLowerCase());
    const query = (searchInputs.find((i) => i.value.trim())?.value || '').trim().toLowerCase();

    let visibleCount = 0;

    productCols.forEach((col) => {
      const card = col.querySelector('.product-card');
      if (!card) return;

      const cardType = (card.dataset.type || '').toLowerCase();
      const cardBrand = (card.dataset.brand || '').toLowerCase();
      const text = card.textContent.toLowerCase();

      const matchType = activeTypes.length === 0 || activeTypes.includes(cardType);
      const matchBrand = activeBrands.length === 0 || activeBrands.includes(cardBrand);
      const matchQuery = !query || text.includes(query);

      const show = matchType && matchBrand && matchQuery;
      col.classList.toggle('d-none', !show);
      if (show) visibleCount += 1;
    });

    if (countEl) {
      countEl.textContent = `Hiển thị ${visibleCount} thiết bị`;
    }
    if (emptyStateEl) {
      emptyStateEl.classList.toggle('d-none', visibleCount > 0);
    }
    syncUrl(activeTypes, activeBrands, query);
  }

  function scheduleFilter() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyFilters);
    }, 120);
  }

  [...typeInputs, ...brandInputs].forEach((cb) => {
    cb.addEventListener('change', applyFilters);
  });

  searchInputs.forEach((input) => {
    input.addEventListener('input', scheduleFilter);
    input.addEventListener('search', scheduleFilter);
    input.closest('form')?.addEventListener('submit', (e) => {
      if (window.location.pathname.endsWith('products.html')) {
        e.preventDefault();
        applyFilters();
      }
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      [...typeInputs, ...brandInputs].forEach((cb) => { cb.checked = false; });
      searchInputs.forEach((input) => { input.value = ''; });
      applyFilters();
    });
  }

  applyFilters();
}

// Form đặt hàng demo trên cart.html
const checkoutForm = document.getElementById('checkoutForm');
const orderFeedback = document.getElementById('orderFeedback');
if (checkoutForm && orderFeedback) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('shipName')?.value.trim();
    const phone = document.getElementById('shipPhone')?.value.trim();
    const address = document.getElementById('shipAddress')?.value.trim();

    if (!name || !phone || !address) {
      orderFeedback.className = 'alert alert-warning py-2 small mb-2';
      orderFeedback.textContent = 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ.';
      return;
    }

    orderFeedback.className = 'alert alert-success py-2 small mb-2';
    orderFeedback.textContent = 'Đã ghi nhận đơn demo #3TX-1026.';
  });
}