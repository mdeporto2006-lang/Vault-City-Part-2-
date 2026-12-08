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
