import { describe, expect, it } from "vitest";
import { formatRupiah } from "./format";

describe("formatRupiah", () => {
  it("memformat angka bulat ke format Rupiah tanpa desimal", () => {
    expect(formatRupiah(125000)).toBe("Rp\u00a0125.000");
  });

  it("memformat angka nol dengan benar", () => {
    expect(formatRupiah(0)).toBe("Rp\u00a00");
  });
});
