# Entity Relationship Diagram (ERD) — Kreasin

Skema database Kreasin dirancang dalam bentuk ternormalisasi di PostgreSQL (Supabase) dengan Row Level Security (RLS) ketat pada setiap tabel.

```mermaid
erDiagram
    profiles {
        uuid id PK
        text full_name
        text phone
        text role
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }

    categories {
        uuid id PK
        text name
        text slug
        text description
        timestamptz created_at
    }

    products {
        uuid id PK
        uuid category_id FK
        text name
        text slug
        text description
        integer base_price
        boolean is_customizable
        boolean is_active
        jsonb print_area_config
        timestamptz created_at
        timestamptz updated_at
    }

    product_variants {
        uuid id PK
        uuid product_id FK
        text sku
        text color_name
        text color_hex
        text size
        integer price_adjustment
        integer stock
        text front_mockup_url
        text back_mockup_url
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    designs {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        uuid variant_id FK
        text title
        jsonb layers_json
        text front_preview_url
        text back_preview_url
        timestamptz created_at
        timestamptz updated_at
    }

    cart_items {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        uuid design_id FK
        integer quantity
        timestamptz created_at
        timestamptz updated_at
    }

    vouchers {
        uuid id PK
        text code
        text discount_type
        integer discount_value
        integer min_order_amount
        integer max_discount_amount
        integer usage_limit
        integer used_count
        timestamptz valid_from
        timestamptz valid_until
        boolean is_active
        timestamptz created_at
    }

    orders {
        uuid id PK
        text order_number
        uuid user_id FK
        text status
        text payment_status
        text shipping_name
        text shipping_phone
        text shipping_address
        text shipping_city
        text shipping_postal_code
        text courier_code
        text courier_service
        integer shipping_cost
        uuid voucher_id FK
        text voucher_code
        integer subtotal
        integer discount_amount
        integer total_amount
        timestamptz created_at
        timestamptz updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid variant_id FK
        uuid design_id FK
        text product_name
        text variant_label
        integer unit_price
        integer quantity
        integer subtotal
        jsonb custom_design_snapshot
        text front_render_url
        text back_render_url
        timestamptz created_at
    }

    categories ||--o{ products : "memiliki"
    products ||--o{ product_variants : "memiliki"
    products ||--o{ designs : "dikustomisasi_pada"
    product_variants ||--o{ designs : "dipilih_pada"
    product_variants ||--o{ cart_items : "dimasukkan_ke"
    designs ||--o{ cart_items : "dilampirkan_pada"
    profiles ||--o{ designs : "membuat"
    profiles ||--o{ cart_items : "memiliki"
    profiles ||--o{ orders : "memesan"
    vouchers ||--o{ orders : "diterapkan_pada"
    orders ||--o{ order_items : "berisi"
    products ||--o{ order_items : "direferensikan"
    product_variants ||--o{ order_items : "dipesan"
    designs ||--o{ order_items : "disalin_ke"
```

## Catatan Desain Skema & Keamanan

1. **Normalisasi & Snapshot**:
   - Harga dasar ada di `products.base_price` dan selisih harga varian di `product_variants.price_adjustment`.
   - Saat pesanan dibuat (`orders` & `order_items`), nama produk, label varian, harga satuan, serta `custom_design_snapshot` + URL render PNG disimpan sebagai snapshot historis agar perubahan harga/produk di masa depan tidak mengubah riwayat transaksi.
2. **Integritas Stok**:
   - `product_variants.stock` memiliki constraint `CHECK (stock >= 0)` di level database sebagai pengaman terakhir terhadap stok minus, selain pengurangan stok atomik di server.
3. **Row Level Security (RLS)**:
   - Fungsi `public.is_admin()` menggunakan `SECURITY DEFINER` agar pengecekan peran admin tidak memicu rekursi RLS pada tabel `profiles`.
   - Pembeli hanya dapat membaca/mengubah `designs`, `cart_items`, dan `orders` miliknya sendiri, serta tidak dapat mengubah kolom `role` pada `profiles`.
