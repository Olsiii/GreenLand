/**
 * api.js
 * Centralised API layer for GreenLand Ecommerce.
 * All network requests go through this module.
 */

const API_BASE = 'https://dummyjson.com';

/**
 * Generic fetch wrapper with error handling.
 * @param {string} url
 * @returns {Promise<any>}
 */
async function apiFetch(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Turn a slug into a display title.
 * @param {string} slug
 */
function categorySlugToName(slug) {
  return String(slug)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Fetch all available product categories.
 * DummyJSON returns a string[]; normalize to { slug, name }[].
 * @returns {Promise<Array<{slug:string,name:string}>>}
 */
async function fetchCategories() {
  const data = await apiFetch(`${API_BASE}/products/categories`);
  return data.map((item) => {
    if (typeof item === 'string') {
      return { slug: item, name: categorySlugToName(item) };
    }
    return {
      slug: item.slug || item,
      name: item.name || categorySlugToName(item.slug || item),
    };
  });
}

/**
 * Fetch all products (up to the specified limit).
 * @param {number} [limit=194]
 * @returns {Promise<Array>}
 */
async function fetchAllProducts(limit = 194) {
  const data = await apiFetch(`${API_BASE}/products?limit=${limit}`);
  return data.products;
}

/**
 * Fetch products filtered by a specific category slug.
 * @param {string} category  — the category slug from the categories endpoint
 * @returns {Promise<Array>}
 */
async function fetchProductsByCategory(category) {
  if (!category || category === 'all') {
    return fetchAllProducts();
  }
  const data = await apiFetch(`${API_BASE}/products/category/${encodeURIComponent(category)}`);
  return data.products;
}

/**
 * Fetch a single product by ID.
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
async function fetchProductById(id) {
  return apiFetch(`${API_BASE}/products/${id}`);
}
