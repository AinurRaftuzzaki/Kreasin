import { z } from "zod";

export const MAX_RENDER_BYTES = 5 * 1024 * 1024; // 5 MB

export const saveDesignSchema = z.object({
  id: z.string().uuid().optional(),
  productId: z.string().uuid("ID produk tidak valid."),
  variantId: z.string().uuid().nullable().optional(),
  title: z
    .string()
    .trim()
    .min(1, "Judul desain wajib diisi.")
    .max(80, "Judul desain maksimal 80 karakter."),
  layers: z.object({
    front: z.array(z.record(z.string(), z.unknown())),
    back: z.array(z.record(z.string(), z.unknown())),
  }),
  frontPreviewDataUrl: z
    .string()
    .startsWith("data:image/png;base64,", "Format preview harus PNG.")
    .nullable()
    .optional(),
  backPreviewDataUrl: z
    .string()
    .startsWith("data:image/png;base64,", "Format preview harus PNG.")
    .nullable()
    .optional(),
});

export type SaveDesignInput = z.infer<typeof saveDesignSchema>;

export function decodePngDataUrl(dataUrl: string): Buffer | null {
  const prefix = "data:image/png;base64,";
  if (!dataUrl.startsWith(prefix)) return null;
  const base64 = dataUrl.slice(prefix.length);
  const buffer = Buffer.from(base64, "base64");
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_RENDER_BYTES) {
    return null;
  }
  return buffer;
}
