# Vault City Cloud Media Setup

Vault City Studio can upload product photos to Supabase Storage and save the resulting public image URL on the product record. The bucket is public for storefront delivery; upload, update, listing, and deletion are restricted to the authenticated user's own folder.

## One-time Supabase setup

1. Open your Supabase project.
2. Open **SQL Editor** and create a new query.
3. Copy the complete contents of supabase/storage.sql into the editor and run it.
4. Confirm the **vc-product-images** bucket appears under **Storage**.

If the SQL editor reports that it only accepts one statement at a time, run the statements in supabase/storage.sql individually, in order.

## Use it

1. Open [Vault City Studio](https://vault-city-part-2.vercel.app/studio/).
2. Sign in to your Vault City account and select your store.
3. Add or edit products and choose their photos (up to 5 MB each; JPEG, PNG, WebP, GIF, or AVIF).
4. Click **Sync to cloud**. Product photos upload to the vc-product-images bucket and their public URLs are saved with the cloud product.
5. On another device, sign in to the same account, select the same store, and click **Load cloud catalog**.

The browser's local product catalog remains available. Cloud image storage is independent of local browser storage. The Supabase service-role key is never sent to the browser.
