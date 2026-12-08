# 06 — SUNFADE

**Direction:** Sun-washed California resale with faded denim, warm paper, terracotta, ocean blue, and relaxed editorial typography. The visual language feels lived-in and curated rather than polished or futuristic.

## Features
- Responsive editorial storefront
- Category filters, text search, and price sorting
- Product condition and size-level stock indicators
- Persistent shopping bag with shipping estimate
- Checkout handoff to a compatible DripVault API
- Reduced-motion support and accessible controls
- Demo catalog fallback when the API is unavailable

## API contract
- `GET /api/products` returns `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` receives `{ items: ["productId|size", ...] }` and should return `{ url }` for Stripe Checkout.

Supports DripVault-style product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, and `was`.

The standalone preview uses sample data if the API is unavailable. A production integration must validate prices, sizes, inventory, and checkout on the server.

## Shared Vault City Store Engine

This storefront imports `../../engine/storefront.js` for DripVault-compatible product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments still require a compatible server-side `/api/products` and `/api/checkout` connection. The checkout server must validate current product IDs, sizes, stock, quantities, and prices before creating a payment session.
