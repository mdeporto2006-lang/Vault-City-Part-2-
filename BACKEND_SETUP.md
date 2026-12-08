# Vault City backend setup

The first backend milestone uses Vercel Functions + Supabase Postgres/Auth. It is deliberately not marked live until a Supabase project and its server-side credentials are connected.

## 1. Create the Supabase project

Create a Supabase project in the Supabase dashboard. Keep the project region reasonably close to the Vercel deployment region. In Project Settings, copy:
- Project URL
- anon/public key
- service_role key

The service role key is a server secret. Never put it in storefront JavaScript, Studio, a public repository, or a `NEXT_PUBLIC_*` variable.

## 2. Create the database tables

Open the Supabase SQL Editor and run `supabase/schema.sql`.

The schema creates:
- `stores`: owner, unique store slug, publish state, brand content, shipping settings
- `products`: store-scoped catalog, price, condition, image URL, sizes and stock

RLS policies allow public reads only for published catalog data and restrict owner access to their own stores/products. The API additionally verifies the signed-in user's Supabase token and store ownership before write operations.

## 3. Connect Vercel environment variables

In the Vault City Part 2 Vercel project, add these variables to the environments you intend to use:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key |
| `VC_DEFAULT_STORE_SLUG` | Optional default catalog slug |

Redeploy after saving the variables. Do not commit real credentials.

## 4. Create the first store

After signing up a user through Supabase Auth, create a store row for that user's Auth UID. Example SQL (replace the values):

```sql
insert into public.stores (owner_id, slug, name, published)
values ('AUTH_USER_UUID', 'demo-store', 'Demo Store', true);
```

Add products through the API once the owner-authenticated management UI is connected. For a public catalog test, create a published product row in the SQL Editor.

## 5. Verify the API

- `GET /api/health` should return `ok: true` after all three Supabase variables are configured.
- `GET /api/products?store=demo-store` should return the engine-compatible `{ products, content, shipping }` payload for a published store.
- Product writes require a Supabase Auth access token in the Authorization Bearer header and the store slug.

## Current milestone and limits

Implemented in this repo:
- `api/health.js`
- `api/products.js`
- `supabase/schema.sql`

Not yet implemented or connected:
- Supabase project provisioning and credentials
- Customer sign-up/sign-in screens in Studio
- Studio-to-cloud product manager integration
- Image hosting (the product `img` field currently stores a URL; use a storage provider such as Vercel Blob before accepting production uploads)
- Stripe checkout creation and webhook-driven order fulfillment
- Server-side inventory reservation and payment-time stock validation

The existing storefront engine can read the catalog response once the default store slug and database are configured. Until then, standalone templates continue to use their demo fallback.
