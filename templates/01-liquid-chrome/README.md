# 01 — Liquid Chrome

**Direction:** DripVault's dark resale identity pushed into a reflective, liquid-metal storefront.

## Visual system
- Near-black canvas with silver/chrome typography and cool ice-blue details.
- Sculptural chrome hero object, orbital rings, ticker strip, and restrained motion.
- Dense, editorial product cards with condition, size availability, pricing, and add-to-bag actions.
- Responsive grid and slide-out shopping bag.

## Data and behavior
The page is previewable on its own using sample products. When deployed alongside a compatible DripVault API, it attempts to load:

- `GET /api/products` — expects `{ products: [...], shipping?: { shipFlat, freeOver } }`
- `POST /api/checkout` — sends `{ items: ["productId|size", ...] }` and expects a Stripe Checkout URL in `{ url }`

Product records support the DripVault fields: `id`, `n`, `b`, `c`, `p`, `sizes: [{ s, q }]`, `cond`, `img`, `was`, `r`, and `d`.

**Important:** The standalone Part 2 preview uses local sample inventory and browser-local bag state. Live inventory and payment processing require the matching API and its server-side validation/configuration; this theme does not copy payment secrets or backend credentials.
