import { z } from "zod";

export const checkoutAddressSchema = z.object({
  shippingName: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter.")
    .max(100, "Nama penerima maksimal 100 karakter."),
  shippingPhone: z
    .string()
    .trim()
    .regex(
      /^(08|\+628|628)[0-9]{8,12}$/,
      "Masukkan nomor HP Indonesia yang valid (contoh: 081234567890)."
    ),
  shippingAddress: z
    .string()
    .trim()
    .min(10, "Alamat lengkap minimal 10 karakter.")
    .max(300, "Alamat lengkap maksimal 300 karakter."),
  shippingCity: z
    .string()
    .trim()
    .min(2, "Kota/Kabupaten wajib diisi.")
    .max(80, "Kota/Kabupaten maksimal 80 karakter."),
  shippingPostalCode: z
    .string()
    .trim()
    .regex(/^[0-9]{5}$/, "Kode pos harus 5 digit angka."),
  courierId: z.string().min(1, "Pilih kurir pengiriman."),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
