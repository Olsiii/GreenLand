/**
 * main.js — bootstrap: shop (index) and cart page.
 */

const shopState = {
  activeCategory: 'all',
  categories: [],
  products: [],
  visibleLimit: 10,
  loading: false,
};

function isShopPage() {
  return document.body.dataset.page === 'shop';
}

function isCartPage() {
  return document.body.dataset.page === 'cart';
}

document.addEventListener('DOMContentLoaded', () => {
  if (isCartPage()) {
    initCartPage();
    return;
  }
  if (isShopPage()) {
    initShopPage();
  }
});

/* ─── Shop page ─────────────────────────────────────────────── */

function initShopPage() {
  bindShopEvents();
  syncCartBadge();

  Promise.all([loadCategories(), loadProducts('all')]).catch((err) => {
    console.error(err);
  });
}

async function loadCategories() {
  try {
    const categories = await fetchCategories();
    shopState.categories = categories;
    renderCategories(categories, shopState.activeCategory, handleCategorySelect);
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
}

async function loadProducts(category) {
  if (shopState.loading) return;
  shopState.loading = true;
  shopState.visibleLimit = 10;

  showProductsSkeleton(9);

  try {
    const products = await fetchProductsByCategory(category);
    shopState.products = products;
    renderProductGrid();
  } catch (err) {
    console.error('Failed to load products:', err);
    const grid = document.getElementById('productsGrid');
    if (grid) {
      grid.innerHTML =
        '<p style="grid-column:1/-1;padding:2rem;color:var(--color-error)">Failed to load products. Please refresh.</p>';
    }
  } finally {
    shopState.loading = false;
  }
}

function renderProductGrid() {
  renderProducts(shopState.products, shopState.activeCategory, handleAddToCart, {
    visibleLimit: shopState.visibleLimit,
    onShowMore: handleShowMore,
  });
  syncCartButtonStates();
}

function handleShowMore() {
  shopState.visibleLimit += 10;
  renderProductGrid();
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function handleCategorySelect(slug) {
  if (slug === shopState.activeCategory) return;
  shopState.activeCategory = slug;
  loadProducts(slug);
  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleAddToCart(product) {
  addToCart(product);
  syncCartBadge();
  syncCartButtonStates();
}

function syncCartBadge() {
  const countEl = document.getElementById('cartCount');
  if (!countEl) return;
  const count = getCartCount();
  countEl.textContent = count;
  countEl.classList.toggle('visible', count > 0);
}

function bindShopEvents() {
  document.addEventListener('cartUpdated', () => {
    syncCartBadge();
    if (document.getElementById('productsGrid')) syncCartButtonStates();
  });
}

/* ─── Cart page ─────────────────────────────────────────────── */

function initCartPage() {
  initCheckout();

  const form = document.getElementById('checkoutForm');
  const overlay = document.getElementById('successOverlay');

  function onQtyChange(productId, newQty) {
    updateCartQty(productId, newQty);
    refreshCartView();
  }

  function onRemoveItem(productId) {
    removeFromCart(productId);
    refreshCartView();
  }

  function refreshCartView() {
    renderCartPage(onQtyChange, onRemoveItem);
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!getCart().length) {
      alert('Your cart is empty.');
      return;
    }

    const btn = document.getElementById('btnCheckoutBar');
    if (btn) btn.disabled = true;

    try {
      const formData = collectFormData();
      const result = await processOrder(formData);

      if (result.success) {
        clearCart();
        resetForm();
        showOrderSuccess();
      }
    } catch (err) {
      console.error('Payment failed:', err);
      alert('Payment failed. Please try again.');
    } finally {
      if (btn) btn.disabled = getCart().length === 0;
    }
  });

  document.addEventListener('cartUpdated', refreshCartView);

  refreshCartView();

  overlay?.addEventListener('click', hideOrderSuccess);
}

function showOrderSuccess() {
  const modal = document.getElementById('successModal');
  const overlay = document.getElementById('successOverlay');
  if (modal) modal.style.display = '';
  if (overlay) overlay.style.display = '';
  document.body.style.overflow = 'hidden';
}

function hideOrderSuccess() {
  const modal = document.getElementById('successModal');
  const overlay = document.getElementById('successOverlay');
  if (modal) modal.style.display = 'none';
  if (overlay) overlay.style.display = 'none';
  document.body.style.overflow = '';
  window.location.href = 'index.html';
}
