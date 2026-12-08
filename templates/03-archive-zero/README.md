# 03 — ARCHIVE ZERO

**Direction:** An editorial resale archive with warm paper, ink-black typography, restrained oxide-red accents, and collectible-product presentation. Built to feel like a considered fashion journal rather than a conventional marketplace.

## Features
- Responsive editorial storefront
- Category filters, text search, and price sorting
- Product imagery, condition labels, and size-level stock states
- Browser-persisted shopping bag with shipping estimate
- Checkout handoff to a compatible DripVault API
- Reduced-motion support and accessible control labels

## API contract
- `GET /api/products` returns `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` receives `{ items: ["productId|size", ...] }` and should return `{ url }` for Stripe Checkout.

Supports DripVault-style product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, and `was`.

The standalone preview uses sample data if the API is unavailable. A production integration must validate prices, sizes, inventory, and checkout on the server.

## Shared Vault City Store Engine

This storefront imports `../../engine/storefront.js` for DripVault-compatible product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments still require a compatible server-side `/api/products` and `/api/checkout` connection. The checkout server must validate current product IDs, sizes, stock, quantities, and prices before creating a payment session.
