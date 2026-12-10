-- Vault City product image storage
-- Run once in the Supabase SQL Editor.
-- The bucket is public for storefront image delivery; writes are restricted to each signed-in owner folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vc-product-images',
  'vc-product-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Vault City owners upload product images" on storage.objects;
create policy "Vault City owners upload product images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'vc-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Vault City owners view their image objects" on storage.objects;
create policy "Vault City owners view their image objects"
on storage.objects for select to authenticated
using (
  bucket_id = 'vc-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Vault City owners update their image objects" on storage.objects;
create policy "Vault City owners update their image objects"
on storage.objects for update to authenticated
using (
  bucket_id = 'vc-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'vc-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Vault City owners delete their image objects" on storage.objects;
create policy "Vault City owners delete their image objects"
on storage.objects for delete to authenticated
using (
  bucket_id = 'vc-product-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
