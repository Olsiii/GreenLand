/**
 * ui.js — DOM rendering for shop and cart page.
 */

const WISHLIST_KEY = 'greenland_wishlist';

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

function staggerDelay(index, step = 40) {
  return `${Math.min(index * step, 400)}ms`;
}

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  } catch {
    return [];
  }
}

function toggleWishlist(productId) {
  const ids = getWishlist();
  const i = ids.indexOf(productId);
  if (i >= 0) ids.splice(i, 1);
  else ids.push(productId);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  return ids.includes(productId);
}

function isWishlisted(productId) {
  return getWishlist().includes(productId);
}

/**
 * @param {Array<{slug:string,name:string}>} categories
 * @param {string} activeCategory
 * @param {function(string):void} onSelect
 */
function renderCategories(categories, activeCategory, onSelect) {
  const bar = document.getElementById('categoriesBar');
  if (!bar) return;

  bar.innerHTML = '';

  const allBtn = _createCategoryBtn('All', 'all', activeCategory === 'all', onSelect);
  bar.appendChild(allBtn);

  categories.forEach((cat) => {
    const slug = cat.slug;
    const name = cat.name;
    const btn = _createCategoryBtn(name, slug, activeCategory === slug, onSelect);
    bar.appendChild(btn);
  });
}

function _createCategoryBtn(label, slug, isActive, onSelect) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'category-btn' + (isActive ? ' category-btn--active' : '');
  btn.dataset.category = slug;
  btn.textContent = label;
  btn.addEventListener('click', () => {
    document.querySelectorAll('#categoriesBar .category-btn').forEach((b) => b.classList.remove('category-btn--active'));
    btn.classList.add('category-btn--active');
    onSelect(slug);
  });
  return btn;
}

/**
 * @param {Array} products — full list for current category
 * @param {string} activeCategory
 * @param {function(Object):void} onAddToCart
 * @param {{ visibleLimit: number, onShowMore?: function(): void }} opts
 */
function renderProducts(products, activeCategory, onAddToCart, opts) {
  const grid = document.getElementById('productsGrid');
  const empty = document.getElementById('productsEmpty');
  const subtitle = document.getElementById('productsSubtitle');
  const showWrap = document.getElementById('productsShowMore');
  const btnShow = document.getElementById('btnShowMore');

  const visibleLimit = opts && opts.visibleLimit != null ? opts.visibleLimit : 10;
  const slice = products.slice(0, visibleLimit);
  const hasMore = products.length > visibleLimit;

  if (!grid) return;

  if (subtitle) {
    subtitle.textContent = `Showing ${slice.length} of ${products.length} item${products.length !== 1 ? 's' : ''}`;
  }

  grid.innerHTML = '';

  if (!products.length) {
    if (empty) empty.style.display = 'block';
    if (showWrap) showWrap.style.display = 'none';
    return;
  }
  if (empty) empty.style.display = 'none';

  slice.forEach((product, index) => {
    const card = _createProductCard(product, index, onAddToCart);
    grid.appendChild(card);
  });

  if (showWrap && btnShow) {
    if (hasMore) {
      showWrap.style.display = 'flex';
      btnShow.onclick = () => opts.onShowMore && opts.onShowMore();
    } else {
      showWrap.style.display = 'none';
    }
  }
}

function showProductsSkeleton(count = 9) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'product-card product-card--skeleton';
    card.innerHTML = `
      <div class="skeleton-box"></div>
      <div style="padding:1rem 0 0;">
        <div class="skeleton-line"></div>
        <div class="skeleton-line skeleton-line--short"></div>
      </div>
    `;
    grid.appendChild(card);
  }
}

function _createProductCard(product, index, onAddToCart) {
  const inCart = isInCart(product.id);
  const wish = isWishlisted(product.id);
  const desc = (product.description || '').slice(0, 80) + (product.description && product.description.length > 80 ? '…' : '');

  const card = document.createElement('article');
  card.className = 'product-card';
  card.style.animationDelay = staggerDelay(index);
  card.dataset.productId = product.id;

  card.innerHTML = `
    <div class="product-card__img-wrap">
      <img class="product-card__img" src="${product.thumbnail}"
           alt="${_escHtml(product.title)}" loading="lazy"
           onerror="this.src='https://placehold.co/400x300/f0f0f0/333?text=Product'" />
    </div>
    <div class="product-card__body">
      <h3 class="product-card__name">${_escHtml(product.title)}</h3>
      <p class="product-card__desc">${_escHtml(desc || 'Product description…')}</p>
      <div class="product-card__actions">
        <span class="product-card__price">${formatPrice(product.price)}</span>
        <button type="button" class="product-card__add ${inCart ? 'added' : ''}" data-product-id="${product.id}">
          ${inCart ? 'In cart' : 'Add to Cart'}
        </button>
        <button type="button" class="product-card__wishlist ${wish ? 'is-active' : ''}" data-wishlist-id="${product.id}" aria-label="Wishlist">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${wish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
    </div>
  `;

  card.querySelector('.product-card__add').addEventListener('click', (e) => {
    e.stopPropagation();
    onAddToCart(product);
    const btn = card.querySelector('.product-card__add');
    btn.classList.add('added');
    btn.textContent = 'In cart';
  });

  card.querySelector('.product-card__wishlist').addEventListener('click', (e) => {
    e.stopPropagation();
    const id = product.id;
    const on = toggleWishlist(id);
    const wbtn = card.querySelector('.product-card__wishlist');
    wbtn.classList.toggle('is-active', on);
    const svg = wbtn.querySelector('svg');
    svg.setAttribute('fill', on ? 'currentColor' : 'none');
  });

  return card;
}

function syncCartButtonStates() {
  document.querySelectorAll('.product-card__add[data-product-id]').forEach((btn) => {
    const id = parseInt(btn.dataset.productId, 10);
    const inCart = isInCart(id);
    btn.classList.toggle('added', inCart);
    btn.textContent = inCart ? 'In cart' : 'Add to Cart';
  });
}

/**
 * Cart page: full list with qty and remove.
 */
function renderCartPage(onQtyChange, onRemove) {
  const root = document.getElementById('cartPageList');
  const empty = document.getElementById('cartPageEmpty');
  const subEl = document.getElementById('cartPageSubtotal');
  const shipEl = document.getElementById('cartPageShipping');
  const totalEl = document.getElementById('cartPageTotal');
  const countEl = document.getElementById('cartPageCount');
  const badge = document.getElementById('cartCount');

  const items = getCart();
  const count = getCartCount();
  const subtotal = getCartTotal();
  const shipping = items.length ? 4 : 0;
  const total = subtotal + shipping;

  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
  }
  if (countEl) {
    countEl.textContent = `You have ${count} item${count !== 1 ? 's' : ''} in your cart`;
  }

  if (!root) return;

  if (!items.length) {
    root.innerHTML = '';
    if (empty) empty.style.display = 'block';
    if (subEl) subEl.textContent = formatPrice(0);
    if (shipEl) shipEl.textContent = formatPrice(0);
    if (totalEl) totalEl.textContent = formatPrice(0);
    return;
  }

  if (empty) empty.style.display = 'none';

  root.innerHTML = '';
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.dataset.id = item.id;
    const desc = (item.description || '').slice(0, 100) + (item.description && item.description.length > 100 ? '…' : '');
    row.innerHTML = `
      <img class="cart-row__img" src="${item.thumbnail}" alt="" onerror="this.src='https://placehold.co/100x100/f0f0f0/333?text=•'" />
      <div class="cart-row__text">
        <div class="cart-row__name">${_escHtml(item.title)}</div>
        <div class="cart-row__desc">${_escHtml(desc || '—')}</div>
      </div>
      <div class="cart-row__qty">
        <span class="cart-row__qty-label">Quantity</span>
        <div class="cart-row__qty-controls">
          <button type="button" class="cart-row__qty-btn" data-action="dec" aria-label="Decrease">−</button>
          <span class="cart-row__qty-val">${item.quantity}</span>
          <button type="button" class="cart-row__qty-btn" data-action="inc" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="cart-row__price">${formatPrice(item.price * item.quantity)}</div>
      <button type="button" class="cart-row__remove" aria-label="Remove">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
      </button>
    `;

    row.querySelector('[data-action="dec"]').addEventListener('click', () => onQtyChange(item.id, item.quantity - 1));
    row.querySelector('[data-action="inc"]').addEventListener('click', () => onQtyChange(item.id, item.quantity + 1));
    row.querySelector('.cart-row__remove').addEventListener('click', () => onRemove(item.id));

    root.appendChild(row);
  });

  if (subEl) subEl.textContent = formatPrice(subtotal);
  if (shipEl) shipEl.textContent = formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);

  const checkoutBtn = document.getElementById('btnCheckoutBar');
  if (checkoutBtn) {
    const totalSpan = checkoutBtn.querySelector('.btn-checkout-bar__amount');
    if (totalSpan) totalSpan.textContent = formatPrice(total);
    checkoutBtn.disabled = items.length === 0;
  }
}

function _escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
