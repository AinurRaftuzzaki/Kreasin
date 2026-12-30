# Kreasin — E-Commerce Produk Kustom

**Kreasin** adalah aplikasi e-commerce portofolio tempat pembeli dapat memilih produk (kaos, tote bag, mug), mendesainnya langsung di editor canvas interaktif dengan preview mockup, menyimpannya ke akun, lalu melakukan checkout dengan pembayaran simulasi.

> [!NOTE]
> **Mode Demo & Pembayaran Simulasi:** Seluruh metode pembayaran dan ongkos kirim pada aplikasi ini bersifat simulasi untuk keperluan portofolio. Tidak ada transaksi keuangan sungguhan dan pengguna dilarang memasukkan data kartu kredit/debit asli.

## Fitur Utama

### Pembeli

- **Katalog Produk (`/katalog`)**: Pencarian teks, filter kategori, rentang harga, warna, ukuran, serta pengurutan.
- **Detail Produk (`/produk/[slug]`)**: Galeri mockup depan/belakang, pemilih warna dan ukuran, status stok, SKU, dan tombol **Kustomisasi Desain**.
- **Editor Desain (`/editor`)**:
  - Canvas interaktif berbasis **Konva (`react-konva`)** dengan `Transformer` (geser, ubah ukuran, putar).
  - Tambah teks (jenis huruf, ukuran, warna) dan unggah gambar (validasi tipe PNG/JPG/WebP & maks. 5 MB).
  - Pengaturan urutan lapisan (naik/turun, tampilkan/sembunyikan, kunci/buka kunci) dan riwayat **Undo/Redo** (`Ctrl+Z` / `Ctrl+Y`).
  - Ganti warna & ukuran varian langsung di editor, preview komposit mockup depan/belakang, dan ekspor PNG 2x.
- **Desain Saya (`/desain-saya`)**: Simpan desain (JSON lapisan + render PNG di Supabase Storage) dan buka kembali di editor.
- **Keranjang (`/keranjang`)**: Store Zustand dengan persistensi `localStorage` untuk tamu serta sinkronisasi otomatis ke akun Supabase saat masuk.
- **Checkout & Pesanan (`/checkout`, `/pesanan`, `/pesanan/[id]`)**: Alamat pengiriman tervalidasi Zod, pilihan kurir simulasi, kode voucher (`KREASIN10`, `HEMAT25K`, `WELCOME15`), pembayaran simulasi berhasil/gagal, riwayat pesanan, dan konfirmasi penerimaan.

### Admin (`/admin`)

- **Dashboard & Grafik**: Ringkasan total pendapatan, jumlah pesanan, pesanan perlu diproses, dan grafik produk terlaris.
- **CRUD Produk & Varian**: Tambah produk baru, kelola stok/harga varian, dan arsipkan produk.
- **Manajemen Pesanan & Desain**: Filter status, ubah status sesuai alur (`Diproses` → `Dikirim` → `Selesai`), serta unduh render PNG desain kustom pelanggan.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript (`strict`)
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Canvas Editor**: Konva & `react-konva`
- **State & Form**: Zustand (`persist`), React Hook Form + Zod
- **Backend & Auth**: Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Testing**: Vitest + React Testing Library + Playwright

## Arsitektur Database & Diagram ERD

Migrasi SQL berada di `supabase/migrations/`:

- `20261229000001_initial_schema.sql`: Skema ternormalisasi 9 tabel.
- `20261229000002_rls_and_storage.sql`: Kebijakan RLS ketat & bucket Storage (`product-mockups`, `design-assets`, `design-renders`).
- `20261230000003_atomic_order_rpc.sql`: Fungsi transaksi atomik `create_order_atomic`.
- `supabase/seed.sql`: Data awal kategori, produk, varian, dan voucher.

```mermaid
erDiagram
    profiles {
        uuid id PK
        text full_name
        text phone
        text role
        text avatar_url
    }
    categories {
        uuid id PK
        text name
        text slug
    }
    products {
        uuid id PK
        uuid category_id FK
        text name
        text slug
        integer base_price
        jsonb print_area_config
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
    }
    cart_items {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        uuid design_id FK
        integer quantity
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
    }
    orders {
        uuid id PK
        text order_number
        uuid user_id FK
        text status
        text payment_status
        integer shipping_cost
        integer subtotal
        integer discount_amount
        integer total_amount
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid variant_id FK
        uuid design_id FK
        integer unit_price
        integer quantity
        integer subtotal
        text front_render_url
    }

    categories ||--o{ products : "memiliki"
    products ||--o{ product_variants : "memiliki"
    profiles ||--o{ designs : "membuat"
    profiles ||--o{ cart_items : "memiliki"
    profiles ||--o{ orders : "memesan"
    orders ||--o{ order_items : "berisi"
    vouchers ||--o{ orders : "diterapkan_pada"
```

## Keamanan Harga, Stok, dan Akses

1. **Hitung Ulang Harga & Ongkir di Server**:
   Endpoint `POST /api/orders` hanya menerima `variantId`, `quantity`, `courierId`, dan `voucherCode` dari client. Harga produk (`base_price + price_adjustment`), biaya kurir, dan potongan voucher selalu dihitung ulang di server dari database/tabel kurir resmi.
2. **Pengurangan Stok Atomik (`FOR UPDATE`)**:
   Fungsi PostgreSQL `public.create_order_atomic` mengunci baris `product_variants` secara deterministik (`FOR UPDATE OF pv`) dalam satu transaksi tunggal, memverifikasi stok cukup, mengurangi stok hanya saat pembayaran berhasil, serta dilindungi constraint database `CHECK (stock >= 0)` untuk mencegah stok minus akibat race condition.
3. **Row Level Security (RLS) & Proteksi Peran**:
   - Pembeli hanya dapat mengakses `designs`, `cart_items`, dan `orders`/`order_items` miliknya sendiri, serta tidak dapat mengubah kolom `role` pada `profiles`.
   - Rute dan API `/admin` memeriksa peran `admin` melalui `public.is_admin()` (`SECURITY DEFINER`) dan guard server `requireAdmin()`.

## Menjalankan Proyek Secara Lokal

1. Salin `.env.example` menjadi `.env.local` (opsional — tanpa `.env.local`, katalog, editor, keranjang, dan checkout simulasi tetap berjalan dalam **mode demo**):
   ```bash
   cp .env.example .env.local
   ```
2. Instal dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Perintah pemeriksaan & pengujian:
   ```bash
   npm run typecheck    # Pemeriksaan TypeScript strict
   npm run lint         # ESLint
   npm run format:check # Prettier
   npm test             # Unit & component test (Vitest)
   npm run test:e2e     # End-to-end test alur beli (Playwright)
   npm run build        # Production build
   ```
