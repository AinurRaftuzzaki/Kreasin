import type { CategoryRow, ProductRow, ProductVariantRow } from "@/types";

const NOW = "2026-12-29T00:00:00.000Z";

export const DEMO_CATEGORIES: CategoryRow[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Kaos",
    slug: "kaos",
    description:
      "Kaos katun premium yang nyaman untuk sablon kustom depan dan belakang.",
    created_at: NOW,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Tote Bag",
    slug: "tote-bag",
    description: "Tote bag kanvas tebal serbaguna dengan area cetak luas.",
    created_at: NOW,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Mug",
    slug: "mug",
    description:
      "Mug keramik berkualitas tinggi untuk hadiah atau koleksi pribadi.",
    created_at: NOW,
  },
];

export const DEMO_PRODUCTS: ProductRow[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    category_id: "11111111-1111-4111-8111-111111111101",
    name: "Kaos Cotton Combed 30s",
    slug: "kaos-cotton-combed-30s",
    description:
      "Kaos harian berbahan 100% katun combed 30s yang lembut, adem, dan menyerap keringat. Cocok untuk desain teks maupun ilustrasi penuh warna.",
    base_price: 89000,
    is_customizable: true,
    is_active: true,
    print_area_config: {
      front: { x: 0.28, y: 0.22, width: 0.44, height: 0.5 },
      back: { x: 0.28, y: 0.2, width: 0.44, height: 0.5 },
    },
    created_at: "2026-12-28T10:00:00.000Z",
    updated_at: NOW,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    category_id: "11111111-1111-4111-8111-111111111101",
    name: "Kaos Oversize Heavyweight 24s",
    slug: "kaos-oversize-heavyweight-24s",
    description:
      "Potongan boxy oversize modern dengan bahan katun 24s yang kokoh dan jatuh rapi. Ideal untuk desain streetwear.",
    base_price: 119000,
    is_customizable: true,
    is_active: true,
    print_area_config: {
      front: { x: 0.27, y: 0.24, width: 0.46, height: 0.48 },
      back: { x: 0.27, y: 0.22, width: 0.46, height: 0.48 },
    },
    created_at: "2026-12-29T09:00:00.000Z",
    updated_at: NOW,
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    category_id: "11111111-1111-4111-8111-111111111102",
    name: "Tote Bag Kanvas Premium",
    slug: "tote-bag-kanvas-premium",
    description:
      "Tote bag berbahan kanvas 12oz yang kuat membawa laptop hingga 15 inci, dilengkapi jahitan ganda pada tali bahu.",
    base_price: 59000,
    is_customizable: true,
    is_active: true,
    print_area_config: {
      front: { x: 0.24, y: 0.35, width: 0.52, height: 0.42 },
      back: { x: 0.24, y: 0.35, width: 0.52, height: 0.42 },
    },
    created_at: "2026-12-27T08:00:00.000Z",
    updated_at: NOW,
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    category_id: "11111111-1111-4111-8111-111111111103",
    name: "Mug Keramik Klasik 11oz",
    slug: "mug-keramik-klasik-11oz",
    description:
      "Mug keramik 325ml dengan lapisan coating sublimasi mengilap, aman untuk minuman panas dan microwave.",
    base_price: 45000,
    is_customizable: true,
    is_active: true,
    print_area_config: {
      front: { x: 0.22, y: 0.28, width: 0.46, height: 0.46 },
      back: { x: 0.22, y: 0.28, width: 0.46, height: 0.46 },
    },
    created_at: "2026-12-26T08:00:00.000Z",
    updated_at: NOW,
  },
];

function makeVariant(
  id: string,
  product_id: string,
  sku: string,
  color_name: string,
  color_hex: string,
  size: string,
  price_adjustment: number,
  stock: number
): ProductVariantRow {
  return {
    id,
    product_id,
    sku,
    color_name,
    color_hex,
    size,
    price_adjustment,
    stock,
    front_mockup_url: null,
    back_mockup_url: null,
    is_active: true,
    created_at: NOW,
    updated_at: NOW,
  };
}

export const DEMO_VARIANTS: ProductVariantRow[] = [
  makeVariant(
    "v-1",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-BLK-S",
    "Hitam",
    "#18181b",
    "S",
    0,
    25
  ),
  makeVariant(
    "v-2",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-BLK-M",
    "Hitam",
    "#18181b",
    "M",
    0,
    40
  ),
  makeVariant(
    "v-3",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-BLK-L",
    "Hitam",
    "#18181b",
    "L",
    0,
    35
  ),
  makeVariant(
    "v-4",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-BLK-XL",
    "Hitam",
    "#18181b",
    "XL",
    5000,
    20
  ),
  makeVariant(
    "v-5",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-WHT-M",
    "Putih",
    "#fafafa",
    "M",
    0,
    38
  ),
  makeVariant(
    "v-6",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-WHT-L",
    "Putih",
    "#fafafa",
    "L",
    0,
    30
  ),
  makeVariant(
    "v-7",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-NVY-M",
    "Navy",
    "#1e3a8a",
    "M",
    0,
    22
  ),
  makeVariant(
    "v-8",
    "22222222-2222-4222-8222-222222222201",
    "KCC30-NVY-L",
    "Navy",
    "#1e3a8a",
    "L",
    0,
    18
  ),

  makeVariant(
    "v-9",
    "22222222-2222-4222-8222-222222222202",
    "KOH24-BLK-M",
    "Hitam",
    "#18181b",
    "M",
    0,
    24
  ),
  makeVariant(
    "v-10",
    "22222222-2222-4222-8222-222222222202",
    "KOH24-BLK-L",
    "Hitam",
    "#18181b",
    "L",
    0,
    28
  ),
  makeVariant(
    "v-11",
    "22222222-2222-4222-8222-222222222202",
    "KOH24-CRM-M",
    "Cream",
    "#f5f0e6",
    "M",
    0,
    18
  ),
  makeVariant(
    "v-12",
    "22222222-2222-4222-8222-222222222202",
    "KOH24-CRM-L",
    "Cream",
    "#f5f0e6",
    "L",
    0,
    16
  ),
  makeVariant(
    "v-13",
    "22222222-2222-4222-8222-222222222202",
    "KOH24-SGE-L",
    "Sage",
    "#6b8e78",
    "L",
    5000,
    14
  ),

  makeVariant(
    "v-14",
    "22222222-2222-4222-8222-222222222203",
    "TBK12-CRM-ALL",
    "Cream",
    "#f5f0e6",
    "All Size",
    0,
    50
  ),
  makeVariant(
    "v-15",
    "22222222-2222-4222-8222-222222222203",
    "TBK12-BLK-ALL",
    "Hitam",
    "#18181b",
    "All Size",
    0,
    42
  ),
  makeVariant(
    "v-16",
    "22222222-2222-4222-8222-222222222203",
    "TBK12-SGE-ALL",
    "Sage",
    "#6b8e78",
    "All Size",
    3000,
    25
  ),

  makeVariant(
    "v-17",
    "22222222-2222-4222-8222-222222222204",
    "MUG11-WHT-325",
    "Putih",
    "#fafafa",
    "325ml",
    0,
    60
  ),
  makeVariant(
    "v-18",
    "22222222-2222-4222-8222-222222222204",
    "MUG11-BLK-325",
    "Hitam",
    "#18181b",
    "325ml",
    5000,
    35
  ),
];
