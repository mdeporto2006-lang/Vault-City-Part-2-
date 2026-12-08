# Vault City — Part 2

A collection of ten reseller storefront themes inspired by the user's DripVault application, with a shared commerce engine and the first Vault City Studio editor.

## Live experiences

- Collection gallery: https://vault-city-part-2.vercel.app/
- Vault City Studio: https://vault-city-part-2.vercel.app/studio/
- Shared storefront engine: `engine/storefront.js`

## Studio V1

The first editor milestone includes:

- Select any of the ten storefront themes and preview it in an embedded live frame.
- Customize store name, announcement bar, hero headline, and hero description.
- Change accent color, page background, and typography mood.
- Save settings in the current browser using local storage.
- Export brand settings as a JSON file.

Studio V1 applies visual overrides to the preview. It does not yet rewrite source files, publish a customized store, or provide drag-and-drop section editing. Those are future milestones.

## Storefront collection

| # | Theme | Direction |
|---|---|---|
| 01 | Liquid Chrome | Black, liquid silver, reflective metal, premium resale |
| 02 | Aftermarket | Technical street culture and inventory-forward shopping |
| 03 | Archive Zero | Vintage editorial resale |
| 04 | Redline Supply | Motorsport streetwear |
| 05 | Form / Object | Contemporary minimalism |
| 06 | Sunfade | Sun-washed vintage |
| 07 | Ghost Unit | Stealth-tech resale |
| 08 | Maison Rotation | Elevated designer resale |
| 09 | Cult Objects | Collectible resale culture |
| 10 | Monochrome Dept. | Brutalist editorial resale |

## Shared commerce engine

The themes use `engine/storefront.js` for product normalization, API loading with demo fallback, search, filtering, sorting, size-level stock, bag storage, shipping totals, and checkout handoff.

The engine is compatible with the DripVault-style product contract:

- `GET /api/products` returns `{ products, content, shipping }`.
- Product records support `id`, `n`, `b`, `t`, `c`, `cond`, `p`, `img`, and `sizes: [{ s, q }]`.
- `POST /api/checkout` accepts `{ items: ["productId|size"] }` and must return a Stripe Checkout URL.

## Production notes

A standalone Vault City preview uses demo fallback data unless a compatible API is provided under that deployment's origin. Live inventory and payments are not automatically connected to the DripVault app. The server must validate current product, size, stock, and price before checkout; client-side validation is not sufficient.

The original DripVault repository is not modified by this project.


## Backend foundation (V1)

The first backend scaffold uses Vercel Functions with Supabase Postgres/Auth:

- `api/health.js`: configuration health check.
- `api/products.js`: public published catalog feed plus owner-authenticated product CRUD.
- `supabase/schema.sql`: multi-store schema and row-level security policies.
- `.env.example`: required server-side environment variables.
- `BACKEND_SETUP.md`: setup, first-store, and verification instructions.

**This is scaffolded, not yet live-connected.** A Supabase project must be created, the SQL applied, and the three Supabase environment variables added to Vercel before the API can serve cloud data. Studio's current product manager still saves locally; cloud sync, image hosting, and payment/order processing are separate milestones.
