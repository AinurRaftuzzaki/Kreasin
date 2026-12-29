-- Kreasin: Seed Data (Categories, Products, Variants, Vouchers)
-- Aman dijalankan ulang (idempotent via ON CONFLICT)

-- 1. Categories
insert into public.categories (id, name, slug, description)
values
  (
    '11111111-1111-4111-8111-111111111101',
    'Kaos',
    'kaos',
    'Kaos katun premium yang nyaman untuk sablon kustom depan dan belakang.'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Tote Bag',
    'tote-bag',
    'Tote bag kanvas tebal serbaguna dengan area cetak luas.'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Mug',
    'mug',
    'Mug keramik berkualitas tinggi untuk hadiah atau koleksi pribadi.'
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description;

-- 2. Products
insert into public.products (
  id,
  category_id,
  name,
  slug,
  description,
  base_price,
  is_customizable,
  is_active,
  print_area_config
)
values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Kaos Cotton Combed 30s',
    'kaos-cotton-combed-30s',
    'Kaos harian berbahan 100% katun combed 30s yang lembut, adem, dan menyerap keringat. Cocok untuk desain teks maupun ilustrasi penuh warna.',
    89000,
    true,
    true,
    '{"front":{"x":0.28,"y":0.22,"width":0.44,"height":0.5},"back":{"x":0.28,"y":0.2,"width":0.44,"height":0.5}}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'Kaos Oversize Heavyweight 24s',
    'kaos-oversize-heavyweight-24s',
    'Potongan boxy oversize modern dengan bahan katun 24s yang kokoh dan jatuh rapi. Ideal untuk desain streetwear.',
    119000,
    true,
    true,
    '{"front":{"x":0.27,"y":0.24,"width":0.46,"height":0.48},"back":{"x":0.27,"y":0.22,"width":0.46,"height":0.48}}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Tote Bag Kanvas Premium',
    'tote-bag-kanvas-premium',
    'Tote bag berbahan kanvas 12oz yang kuat membawa laptop hingga 15 inci, dilengkapi jahitan ganda pada tali bahu.',
    59000,
    true,
    true,
    '{"front":{"x":0.24,"y":0.35,"width":0.52,"height":0.42},"back":{"x":0.24,"y":0.35,"width":0.52,"height":0.42}}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111103',
    'Mug Keramik Klasik 11oz',
    'mug-keramik-klasik-11oz',
    'Mug keramik 325ml dengan lapisan coating sublimasi mengilap, aman untuk minuman panas dan microwave.',
    45000,
    true,
    true,
    '{"front":{"x":0.22,"y":0.28,"width":0.46,"height":0.46},"back":{"x":0.22,"y":0.28,"width":0.46,"height":0.46}}'::jsonb
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  base_price = excluded.base_price,
  print_area_config = excluded.print_area_config;

-- 3. Product Variants
insert into public.product_variants (
  product_id,
  sku,
  color_name,
  color_hex,
  size,
  price_adjustment,
  stock,
  is_active
)
values
  -- Kaos Cotton Combed 30s
  ('22222222-2222-4222-8222-222222222201', 'KCC30-BLK-S', 'Hitam', '#18181b', 'S', 0, 25, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-BLK-M', 'Hitam', '#18181b', 'M', 0, 40, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-BLK-L', 'Hitam', '#18181b', 'L', 0, 35, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-BLK-XL', 'Hitam', '#18181b', 'XL', 5000, 20, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-WHT-M', 'Putih', '#fafafa', 'M', 0, 38, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-WHT-L', 'Putih', '#fafafa', 'L', 0, 30, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-NVY-M', 'Navy', '#1e3a8a', 'M', 0, 22, true),
  ('22222222-2222-4222-8222-222222222201', 'KCC30-NVY-L', 'Navy', '#1e3a8a', 'L', 0, 18, true),

  -- Kaos Oversize Heavyweight 24s
  ('22222222-2222-4222-8222-222222222202', 'KOH24-BLK-M', 'Hitam', '#18181b', 'M', 0, 24, true),
  ('22222222-2222-4222-8222-222222222202', 'KOH24-BLK-L', 'Hitam', '#18181b', 'L', 0, 28, true),
  ('22222222-2222-4222-8222-222222222202', 'KOH24-CRM-M', 'Cream', '#f5f0e6', 'M', 0, 18, true),
  ('22222222-2222-4222-8222-222222222202', 'KOH24-CRM-L', 'Cream', '#f5f0e6', 'L', 0, 16, true),
  ('22222222-2222-4222-8222-222222222202', 'KOH24-SGE-L', 'Sage', '#6b8e78', 'L', 5000, 14, true),

  -- Tote Bag Kanvas Premium
  ('22222222-2222-4222-8222-222222222203', 'TBK12-CRM-ALL', 'Cream', '#f5f0e6', 'All Size', 0, 50, true),
  ('22222222-2222-4222-8222-222222222203', 'TBK12-BLK-ALL', 'Hitam', '#18181b', 'All Size', 0, 42, true),
  ('22222222-2222-4222-8222-222222222203', 'TBK12-SGE-ALL', 'Sage', '#6b8e78', 'All Size', 3000, 25, true),

  -- Mug Keramik Klasik 11oz
  ('22222222-2222-4222-8222-222222222204', 'MUG11-WHT-325', 'Putih', '#fafafa', '325ml', 0, 60, true),
  ('22222222-2222-4222-8222-222222222204', 'MUG11-BLK-325', 'Hitam', '#18181b', '325ml', 5000, 35, true)
on conflict (sku) do update set
  stock = excluded.stock,
  price_adjustment = excluded.price_adjustment;

-- 4. Vouchers
insert into public.vouchers (
  code,
  discount_type,
  discount_value,
  min_order_amount,
  max_discount_amount,
  usage_limit,
  is_active
)
values
  ('KREASIN10', 'percentage', 10, 100000, 30000, 100, true),
  ('HEMAT25K', 'fixed', 25000, 150000, null, 50, true),
  ('WELCOME15', 'percentage', 15, 75000, 20000, 200, true)
on conflict (code) do update set
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  min_order_amount = excluded.min_order_amount,
  max_discount_amount = excluded.max_discount_amount,
  is_active = excluded.is_active;
