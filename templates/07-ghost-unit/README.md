# GHOST UNIT — Template 07

A stealth-tech resale storefront: graphite, mineral grey, acid green, oversized condensed typography, and restrained product presentation.

## Included
- Responsive storefront layout
- Product search, category filters, and price sorting
- Size-level stock indicators and selection
- Persistent shopping bag using localStorage
- Shipping estimate placeholder and checkout handoff
- Demo catalog fallback when the API is unavailable
- Reduced-motion-safe, no external asset dependency

## DripVault API contract

The template attempts:

- `GET /api/products` → `{ "products": [...] }`
- `POST /api/checkout` with `{ "items": ["productId|size"] }` → `{ "url": "https://checkout.stripe.com/..." }`

Product fields supported: `id`, `n` (name), `b` (brand), `c` (category), `p` (price), `sizes: [{s,q}]`, `cond`, `img`, and optional `was` (previous price).

The checkout endpoint must validate product IDs, sizes, quantities, current inventory, and prices server-side before creating a Stripe Checkout Session. Never trust client-submitted prices or stock. The storefront's demo catalog is for preview only; production inventory and payment require a connected backend.


## Shared Vault City Store Engine

This storefront imports `../../engine/storefront.js` for DripVault-compatible product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments still require a compatible server-side `/api/products` and `/api/checkout` connection. The checkout server must validate current product IDs, sizes, stock, quantities, and prices before creating a payment session.
