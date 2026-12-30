import { z } from "zod";

export const adminCreateProductSchema = z.object({
  categoryId: z.string().uuid("Kategori tidak valid."),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung."
    ),
  description: z.string().trim().max(1000).default(""),
  basePrice: z.number().int().min(0, "Harga dasar tidak boleh negatif."),
  isCustomizable: z.boolean().default(true),
  initialVariant: z.object({
    sku: z.string().trim().min(2, "SKU minimal 2 karakter.").max(40),
    colorName: z.string().trim().min(1, "Warna wajib diisi.").max(40),
    colorHex: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Format warna hex harus #RRGGBB."),
    size: z.string().trim().min(1, "Ukuran wajib diisi.").max(20),
    stock: z.number().int().min(0, "Stok tidak boleh negatif."),
    priceAdjustment: z.number().int().default(0),
    frontMockupUrl: z.string().url().nullable().optional(),
  }),
});

export const adminUpdateVariantSchema = z.object({
  variantId: z.string().uuid("ID varian tidak valid."),
  stock: z.number().int().min(0, "Stok minimal 0."),
  priceAdjustment: z.number().int(),
});

export const adminUpdateOrderStatusSchema = z.object({
  status: z.enum([
    "pending_payment",
    "processing",
    "shipped",
    "completed",
    "cancelled",
    "payment_failed",
  ]),
});
