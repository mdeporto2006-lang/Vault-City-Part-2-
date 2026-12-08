/**
 * Vault City Store Engine
 * Shared data + commerce helpers for all Vault City storefront themes.
 * Compatible with DripVault's live API: GET /api/products and POST /api/checkout.
 * No framework dependency. Import from a theme with:
 *   import * as Store from "../../engine/storefront.js";
 */

export const DEFAULT_SHIPPING = Object.freeze({ shipFlat: 8, freeOver: 150 });

const text = (value, fallback = "") =>
  typeof value === "string" ? value.trim() : value == null ? fallback : String(value).trim();

const positiveMoney = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : 0;
};

export function normalizeSize(size) {
  if (!size || typeof size !== "object") return null;
  const label = text(size.s ?? size.size, "One size");
  const quantity = Math.max(0, Math.floor(Number(size.q ?? size.quantity ?? 0)) || 0);
  return { s: label, q: quantity };
}

export function normalizeProduct(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;
  const id = text(raw.id ?? raw.productId ?? index);
  const price = positiveMoney(raw.p ?? raw.price);
  const rawSizes = Array.isArray(raw.sizes)
    ? raw.sizes
    : [{ s: raw.s ?? raw.size ?? "One size", q: raw.sold ? 0 : 1 }];
  const sizes = rawSizes.map(normalizeSize).filter(Boolean);
  const merged = new Map();
  for (const size of sizes) merged.set(size.s, (merged.get(size.s) || 0) + size.q);
  const stock = [...merged].map(([s, q]) => ({ s, q }));
  const totalStock = stock.reduce((sum, size) => sum + size.q, 0);
  return {
    id,
    name: text(raw.n ?? raw.name, "Untitled product"),
    brand: text(raw.b ?? raw.brand, "Independent"),
    category: text(raw.c ?? raw.category, "Other"),
    type: text(raw.t ?? raw.type),
    condition: text(raw.cond ?? raw.condition, "Pre-owned"),
    color: text(raw.color),
    image: text(raw.img ?? raw.image),
    price,
    compareAt: positiveMoney(raw.was ?? raw.compareAt),
    sizes: stock,
    totalStock,
    soldOut: totalStock < 1 || Boolean(raw.sold),
    raw
  };
}

export function normalizeCatalog(products) {
  return (Array.isArray(products) ? products : [])
    .map(normalizeProduct)
    .filter((product) => product && product.id && product.price > 0);
}

export async function loadStore({ endpoint = "/api/products", fallback = [] } = {}) {
  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Product feed returned ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload.products)) throw new Error("Product feed is missing products[]");
    return {
      products: normalizeCatalog(payload.products),
      content: payload.content && typeof payload.content === "object" ? payload.content : {},
      shipping: normalizeShipping(payload.shipping),
      source: "live"
    };
  } catch (error) {
    return {
      products: normalizeCatalog(fallback),
      content: {},
      shipping: { ...DEFAULT_SHIPPING },
      source: "demo",
      error
    };
  }
}

export function normalizeShipping(value) {
  const flat = Number(value?.shipFlat);
  const free = value?.freeOver == null || value?.freeOver === "" ? null : Number(value.freeOver);
  return {
    shipFlat: Number.isFinite(flat) && flat >= 0 ? flat : DEFAULT_SHIPPING.shipFlat,
    freeOver: free === null || (Number.isFinite(free) && free > 0) ? free : DEFAULT_SHIPPING.freeOver
  };
}

export function availableSizes(product) {
  return (product?.sizes || []).filter((size) => size.q > 0);
}

export function quantityForSize(product, size) {
  return (product?.sizes || []).find((item) => item.s === size)?.q || 0;
}

export function searchProducts(products, query = "") {
  const words = text(query).toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...products];
  return products.filter((product) => {
    const searchable = [
      product.name, product.brand, product.category, product.type,
      product.condition, product.color,
      ...availableSizes(product).map((size) => size.s)
    ].join(" ").toLowerCase();
    return words.every((word) => searchable.includes(word));
  });
}

export function filterProducts(products, { category = "All", size = "Any size", inStock = false } = {}) {
  return products.filter((product) =>
    (category === "All" || product.category.toLowerCase() === category.toLowerCase()) &&
    (size === "Any size" || quantityForSize(product, size) > 0) &&
    (!inStock || !product.soldOut)
  );
}

export function sortProducts(products, sort = "featured") {
  const copy = [...products];
  if (sort === "price-low") copy.sort((a, b) => a.price - b.price);
  if (sort === "price-high") copy.sort((a, b) => b.price - a.price);
  if (sort === "name") copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "newest") copy.sort((a, b) => Number(b.raw?.d || 0) - Number(a.raw?.d || 0));
  return copy;
}

export const bagKey = (productId, size) => `${productId}|${size}`;

export function parseBagKey(key) {
  const value = String(key);
  const split = value.indexOf("|");
  if (split < 1) return null;
  return { id: value.slice(0, split), size: value.slice(split + 1) };
}

export function readBag(storageKey = "vc-bag") {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value) ? [...new Set(value.map(String))] : [];
  } catch {
    return [];
  }
}

export function writeBag(items, storageKey = "vc-bag") {
  const safe = [...new Set((Array.isArray(items) ? items : []).map(String))];
  try { localStorage.setItem(storageKey, JSON.stringify(safe)); } catch {}
  return safe;
}

export function addToBag(items, product, size) {
  if (!product || quantityForSize(product, size) < 1) return [...items];
  return [...new Set([...items, bagKey(product.id, size)])];
}

export function cleanBag(items, products) {
  return [...new Set((Array.isArray(items) ? items : []).map(String))].filter((key) => {
    const parsed = parseBagKey(key);
    const product = parsed && products.find((item) => item.id === parsed.id);
    return product && quantityForSize(product, parsed.size) > 0;
  });
}

export function bagDetails(items, products) {
  return (items || []).map((key) => {
    const parsed = parseBagKey(key);
    const product = parsed && products.find((item) => item.id === parsed.id);
    if (!product || quantityForSize(product, parsed.size) < 1) return null;
    return { key, product, size: parsed.size, price: product.price };
  }).filter(Boolean);
}

export function shippingFor(subtotal, settings = DEFAULT_SHIPPING) {
  const config = normalizeShipping(settings);
  if (config.shipFlat === 0) return 0;
  if (config.freeOver !== null && subtotal >= config.freeOver) return 0;
  return config.shipFlat;
}

export function bagTotals(items, products, shipping = DEFAULT_SHIPPING) {
  const lines = bagDetails(items, products);
  const subtotal = lines.reduce((sum, line) => sum + line.price, 0);
  const shippingCost = shippingFor(subtotal, shipping);
  return { lines, subtotal, shipping: shippingCost, total: subtotal + shippingCost };
}

/**
 * Sends only productId|size keys. The server must re-check price and inventory.
 * The returned URL is accepted only from Stripe Checkout.
 */
export async function startCheckout(items, { endpoint = "/api/checkout" } = {}) {
  if (!Array.isArray(items) || !items.length) throw new Error("Your bag is empty.");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ items })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Checkout could not be started.");
  let url;
  try { url = new URL(payload.url); } catch { throw new Error("The checkout server returned an invalid URL."); }
  if (url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") {
    throw new Error("The checkout URL did not pass validation.");
  }
  return url.href;
}
