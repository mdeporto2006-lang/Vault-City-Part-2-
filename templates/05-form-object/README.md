# 05 — FORM / OBJECT

**Direction:** A restrained contemporary design-object storefront. Mineral grey, near-black typography, a sharp acid-green accent, oversized type, and functional product-first layouts.

## Features
- Responsive editorial storefront
- Category filters, text search, and price sorting
- Product condition and size-level stock indicators
- Persistent shopping bag with shipping estimate
- Checkout handoff to a compatible DripVault API
- Reduced-motion support and accessible controls

## API contract
- `GET /api/products` returns `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` receives `{ items: ["productId|size", ...] }` and should return `{ url }` for Stripe Checkout.

Supports DripVault-style product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, and `was`.

The standalone preview uses sample data if the API is unavailable. A production integration must validate prices, sizes, inventory, and checkout on the server.