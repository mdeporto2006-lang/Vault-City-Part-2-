# MAISON ROTATION — Template 08

An elevated designer-resale storefront: warm stone, oxblood, antique gold, refined serif typography, and private-selection merchandising.

## Included
- Responsive editorial storefront
- Product search, category filters, and price sorting
- Size-level inventory selection and sold-out states
- Persistent shopping bag using localStorage
- Checkout handoff to a compatible DripVault backend
- Demo catalog fallback when the API is unavailable

## API contract
- `GET /api/products` → `{ "products": [...] }`
- `POST /api/checkout` with `{ "items": ["productId|size"] }` → `{ "url": "https://checkout.stripe.com/..." }`

Supported product fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{s,q}]`, `cond`, `img`, and optional `was`.

Production inventory, pricing, and payment require the connected backend. The checkout endpoint must validate product IDs, selected sizes, quantities, current stock, and prices server-side before creating a Stripe Checkout Session. Never trust client-submitted prices or inventory.


## Shared Vault City Store Engine

This storefront imports `../../engine/storefront.js` for product normalization, API loading with demo fallback, search, category filtering, sorting, size-level inventory, persistent bag storage, shipping totals, and validated Stripe Checkout handoff. Live inventory and payments require a compatible server-side `/api/products` and `/api/checkout` connection. The checkout server must validate current IDs, sizes, stock, quantities, and prices.
