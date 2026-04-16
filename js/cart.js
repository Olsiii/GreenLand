/**
 * cart.js
 * Cart state management using localStorage.
 * Provides a clean API for the rest of the app to interact with cart data.
 */

const CART_KEY = 'greenland_cart';

/* ─── Internal helpers ──────────────────────────────────────── */

/** Read raw cart array from localStorage. */
function _readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

/** Write cart array to localStorage and fire the custom event. */
function _writeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { items } }));
}

/* ─── Public API ────────────────────────────────────────────── */

/**
 * Get all cart items.
 * @returns {Array<{id, title, price, thumbnail, quantity}>}
 */
function getCart() {
  return _readCart();
}

/**
 * Add a product to the cart, or increment its quantity if already present.
 * @param {Object} product  — dummyjson product object
 * @param {number} [qty=1]
 */
function addToCart(product, qty = 1) {
  const items = _readCart();
  const existing = items.find(item => item.id === product.id);

  if (existing) {
    existing.quantity += qty;
  } else {
    items.push({
      id:          product.id,
      title:       product.title,
      price:       product.price,
      thumbnail:   product.thumbnail,
      brand:       product.brand || '',
      category:    product.category || '',
      description: product.description || '',
      quantity:    qty,
    });
  }

  _writeCart(items);
}

/**
 * Update the quantity of a cart item.
 * Removes the item if the new quantity is ≤ 0.
 * @param {number} productId
 * @param {number} newQty
 */
function updateCartQty(productId, newQty) {
  let items = _readCart();
  if (newQty <= 0) {
    items = items.filter(item => item.id !== productId);
  } else {
    const item = items.find(i => i.id === productId);
    if (item) item.quantity = newQty;
  }
  _writeCart(items);
}

/**
 * Remove a single item from the cart.
 * @param {number} productId
 */
function removeFromCart(productId) {
  const items = _readCart().filter(item => item.id !== productId);
  _writeCart(items);
}

/**
 * Empty the entire cart (called after successful payment).
 */
function clearCart() {
  _writeCart([]);
}

/**
 * Get the total number of items (sum of quantities).
 * @returns {number}
 */
function getCartCount() {
  return _readCart().reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Get the total price of all items.
 * @returns {number}
 */
function getCartTotal() {
  return _readCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Check whether a product is already in the cart.
 * @param {number} productId
 * @returns {boolean}
 */
function isInCart(productId) {
  return _readCart().some(item => item.id === productId);
}
