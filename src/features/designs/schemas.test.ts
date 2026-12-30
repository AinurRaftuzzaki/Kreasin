import { describe, expect, it } from "vitest";
import { decodePngDataUrl, saveDesignSchema } from "./schemas";

describe("saveDesignSchema", () => {
  it("menerima payload simpan desain yang valid", () => {
    const res = saveDesignSchema.safeParse({
      productId: "22222222-2222-4222-8222-222222222201",
      variantId: null,
      title: "Desain Kaos Komunitas",
      layers: { front: [{ id: "1", type: "text" }], back: [] },
      frontPreviewDataUrl: "data:image/png;base64,iVBORw0KGgo=",
    });
    expect(res.success).toBe(true);
  });

  it("menolak judul kosong atau format preview non-PNG", () => {
    const res = saveDesignSchema.safeParse({
      productId: "22222222-2222-4222-8222-222222222201",
      title: "   ",
      layers: { front: [], back: [] },
      frontPreviewDataUrl: "data:image/jpeg;base64,AAA",
    });
    expect(res.success).toBe(false);
  });
});

describe("decodePngDataUrl", () => {
  it("mendekode base64 PNG menjadi Buffer dan menolak prefix selain PNG", () => {
    const buf = decodePngDataUrl("data:image/png;base64,SGVsbG8=");
    expect(buf).not.toBeNull();
    expect(buf?.toString("utf8")).toBe("Hello");

    expect(decodePngDataUrl("data:image/jpeg;base64,SGVsbG8=")).toBeNull();
    expect(decodePngDataUrl("data:image/png;base64,")).toBeNull();
  });
});
