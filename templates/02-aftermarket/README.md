# 02 — AFTERMARKET

**Direction:** A technical, high-energy DripVault storefront. Graphite panels, icy-blue controls, system labels, inventory-forward product cards, and a bold resale interface.

## Features
- Responsive product grid
- Category filtering, text search, and price sorting
- Size-level stock states
- Browser-persisted bag with shipping estimate
- Checkout handoff to a compatible DripVault API

## API contract
- `GET /api/products` returns `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` receives `{ items: ["productId|size", ...] }` and should return `{ url }` for Stripe Checkout.

Supports DripVault-style product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, `was`, `r`, and `d`.

The standalone preview uses sample data if the API is unavailable. A production integration must validate prices, sizes, inventory, and checkout on the server.

## Shared engine

This theme imports `../../engine/storefront.js` for product normalization, live-feed loading with demo fallback, search, category filtering, sorting, size-level stock checks, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. The storefront uses the shared `vc-aftermarket-bag` storage key. The preview still uses demo products unless a compatible `/api/products` endpoint is available on this deployment; live checkout requires a configured server-side `/api/checkout` endpoint and server-side inventory/price validation.
