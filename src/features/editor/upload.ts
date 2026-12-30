export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type ImageValidationResult = { ok: true } | { ok: false; error: string };

export function validateImageFile(file: {
  type: string;
  size: number;
}): ImageValidationResult {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      ok: false,
      error: "Format file tidak didukung. Gunakan PNG, JPG, atau WebP.",
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: "File gambar kosong atau rusak.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      ok: false,
      error: "Ukuran gambar maksimal 5 MB.",
    };
  }

  return { ok: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Gagal membaca file gambar."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

export function fitImageDimensions(
  naturalWidth: number,
  naturalHeight: number,
  maxDimension = 200
): { width: number; height: number } {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: maxDimension, height: maxDimension };
  }
  const scale = Math.min(
    1,
    maxDimension / Math.max(naturalWidth, naturalHeight)
  );
  return {
    width: Math.max(24, Math.round(naturalWidth * scale)),
    height: Math.max(24, Math.round(naturalHeight * scale)),
  };
}

export function loadImageDimensions(
  src: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      resolve(fitImageDimensions(img.naturalWidth, img.naturalHeight));
    };
    img.onerror = () => reject(new Error("Gagal memuat dimensi gambar."));
    img.src = src;
  });
}
