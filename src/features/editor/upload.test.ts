import { describe, expect, it } from "vitest";
import {
  fitImageDimensions,
  MAX_UPLOAD_SIZE_BYTES,
  validateImageFile,
} from "./upload";

describe("validateImageFile", () => {
  it("menerima file PNG, JPEG, dan WebP di bawah 5 MB", () => {
    expect(validateImageFile({ type: "image/png", size: 1024 })).toEqual({
      ok: true,
    });
    expect(validateImageFile({ type: "image/jpeg", size: 2048 })).toEqual({
      ok: true,
    });
    expect(validateImageFile({ type: "image/webp", size: 4096 })).toEqual({
      ok: true,
    });
  });

  it("menolak tipe file yang tidak didukung", () => {
    const res = validateImageFile({ type: "application/pdf", size: 1024 });
    expect(res.ok).toBe(false);
  });

  it("menolak file yang melebihi batas 5 MB atau kosong", () => {
    expect(
      validateImageFile({
        type: "image/png",
        size: MAX_UPLOAD_SIZE_BYTES + 1,
      }).ok
    ).toBe(false);
    expect(validateImageFile({ type: "image/png", size: 0 }).ok).toBe(false);
  });
});

describe("fitImageDimensions", () => {
  it("menskalakan gambar besar secara proporsional agar muat di area cetak", () => {
    expect(fitImageDimensions(1000, 500, 200)).toEqual({
      width: 200,
      height: 100,
    });
    expect(fitImageDimensions(120, 80, 200)).toEqual({
      width: 120,
      height: 80,
    });
  });
});
