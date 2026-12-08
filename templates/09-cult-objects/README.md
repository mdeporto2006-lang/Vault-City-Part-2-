# CULT OBJECTS — Template 09
Gallery-like collectible resale storefront with warm gallery white, electric cobalt, oversized typography, search, category filters, price sorting, size-level stock, persistent bag, and checkout handoff.

API:
- GET /api/products -> { "products": [...] }
- POST /api/checkout with { "items": ["productId|size"] } -> { "url": "https://checkout.stripe.com/..." }

Supported fields: id, n, b, c, p, sizes:[{s,q}], cond, img. Server must validate IDs, sizes, quantities, stock, and prices before creating payment sessions. Demo catalog is preview-only.

## Shared Vault City Store Engine

This storefront imports `../../engine/storefront.js` for product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments require a compatible server-side `/api/products` and `/api/checkout` connection. The checkout server must validate current IDs, sizes, stock, quantities, and prices.
