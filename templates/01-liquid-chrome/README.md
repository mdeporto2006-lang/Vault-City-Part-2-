# 01 — Liquid Chrome

**Direction:** DripVault's dark resale identity pushed into a reflective, liquid-metal storefront.

## Visual system
- Near-black canvas with silver/chrome typography and cool ice-blue details.
- Sculptural chrome hero object, orbital rings, ticker strip, and restrained motion.
- Dense, editorial product cards with condition, size availability, pricing, and add-to-bag actions.
- Responsive grid and slide-out shopping bag.

## Data and behavior
The page uses the shared Vault City module at `../../engine/storefront.js` for product normalization, live feed loading, search, category filtering, sorting, inventory-aware size selection, persistent bag state, shipping totals, and Stripe checkout handoff. It remains previewable using sample products when the API is unavailable. When deployed alongside the compatible DripVault API, the shared engine loads:

- `GET /api/products` — expects `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` — sends `{ items: ["productId|size", ...] }` and expects a Stripe Checkout URL in `{ url }`

Product records support the DripVault fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, `was`, `r`, and `d`.

**Important:** The standalone Part 2 preview falls back to sample inventory and browser-local bag state when `/api/products` is unavailable. Live inventory and payment processing require the matching API and its server-side validation/configuration; this theme does not copy payment secrets or backend credentials. The shared engine is a common client-side contract, not a copy of DripVault's backend.
