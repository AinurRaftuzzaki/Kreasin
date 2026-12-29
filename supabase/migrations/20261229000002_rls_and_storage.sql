-- Kreasin: Row Level Security (RLS) & Storage Buckets

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.designs enable row level security;
alter table public.cart_items enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- 1. Profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "Users can update own profile without changing role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- 2. Categories
create policy "Public can view categories"
  on public.categories for select
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Products
create policy "Public can view active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Product Variants
create policy "Public can view active variants"
  on public.product_variants for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Designs
create policy "Users can view own designs"
  on public.designs for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can insert own designs"
  on public.designs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own designs"
  on public.designs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own designs"
  on public.designs for delete
  using (auth.uid() = user_id);

-- 6. Cart Items
create policy "Users can manage own cart items"
  on public.cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Vouchers
create policy "Authenticated users can view active vouchers"
  on public.vouchers for select
  to authenticated
  using (is_active = true or public.is_admin());

create policy "Admins can manage vouchers"
  on public.vouchers for all
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Orders (created via server-side transaction / service role)
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- 9. Order Items
create policy "Users can view own order items"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

-- Storage Buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'product-mockups',
    'product-mockups',
    true,
    5242880,
    array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  ),
  (
    'design-assets',
    'design-assets',
    false,
    5242880,
    array['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'design-renders',
    'design-renders',
    false,
    5242880,
    array['image/png']
  )
on conflict (id) do nothing;

-- Storage Policies: product-mockups
create policy "Public can read product mockups"
  on storage.objects for select
  using (bucket_id = 'product-mockups');

create policy "Admins can manage product mockups"
  on storage.objects for all
  using (bucket_id = 'product-mockups' and public.is_admin())
  with check (bucket_id = 'product-mockups' and public.is_admin());

-- Storage Policies: design-assets (folder: <user_id>/...)
create policy "Users can read own design assets or admin"
  on storage.objects for select
  using (
    bucket_id = 'design-assets'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "Users can upload own design assets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'design-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own design assets"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'design-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage Policies: design-renders (folder: <user_id>/...)
create policy "Users can read own design renders or admin"
  on storage.objects for select
  using (
    bucket_id = 'design-renders'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "Users can upload own design renders"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'design-renders'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own design renders"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'design-renders'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own design renders"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'design-renders'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
