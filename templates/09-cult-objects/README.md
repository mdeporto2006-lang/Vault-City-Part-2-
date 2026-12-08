# CULT OBJECTS — Template 09
Gallery-like collectible resale storefront with warm gallery white, electric cobalt, oversized typography, search, category filters, price sorting, size-level stock, persistent bag, and checkout handoff.

API:
- GET /api/products -> { "products": [...] }
- POST /api/checkout with { "items": ["productId|size"] } -> { "url": "https://checkout.stripe.com/..." }

Supported fields: id, n, b, c, p, sizes:[{s,q}], cond, img. Server must validate IDs, sizes, quantities, stock, and prices before creating payment sessions. Demo catalog is preview-only.