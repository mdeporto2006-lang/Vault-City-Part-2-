# 04 — REDLINE SUPPLY

**Direction:** A motorsport-influenced resale storefront. Asphalt-black surfaces, pit-lane orange, technical labels, angled geometry, and high-contrast product presentation.

## Features
- Responsive storefront with bold race-spec art direction
- Category filtering, text search, and price sorting
- Size-level stock states and product condition labels
- Persistent shopping bag with shipping estimate
- Checkout handoff to a compatible DripVault API
- Reduced-motion support and accessible control labels

## API contract
- `GET /api/products` returns `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` receives `{ items: ["productId|size", ...] }` and should return `{ url }` for Stripe Checkout.

Supports DripVault-style product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, and `was`.

The standalone preview uses sample data if the API is unavailable. A production integration must validate prices, sizes, inventory, and checkout on the server.