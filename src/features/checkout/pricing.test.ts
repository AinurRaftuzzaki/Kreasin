import { describe, expect, it } from "vitest";
import {
  calculateOrderSummary,
  calculateVoucherDiscount,
  DEMO_VOUCHERS,
} from "./pricing";

describe("calculateVoucherDiscount", () => {
  const kreasin10 = DEMO_VOUCHERS[0]!;
  const hemat25k = DEMO_VOUCHERS[1]!;

  it("menghitung diskon persentase dengan batas maksimal", () => {
    const res1 = calculateVoucherDiscount(kreasin10, 150000);
    expect(res1).toEqual({ ok: true, discountAmount: 15000 });

    const res2 = calculateVoucherDiscount(kreasin10, 500000);
    expect(res2).toEqual({ ok: true, discountAmount: 30000 });
  });

  it("menghitung diskon nominal tetap dan menolak jika di bawah minimal belanja", () => {
    expect(calculateVoucherDiscount(hemat25k, 200000)).toEqual({
      ok: true,
      discountAmount: 25000,
    });

    const tooLow = calculateVoucherDiscount(hemat25k, 100000);
    expect(tooLow.ok).toBe(false);
  });

  it("menolak voucher non-aktif atau kedaluwarsa", () => {
    const inactive = { ...kreasin10, is_active: false };
    expect(calculateVoucherDiscount(inactive, 200000).ok).toBe(false);

    const expired = {
      ...kreasin10,
      valid_until: "2020-01-01T00:00:00.000Z",
    };
    expect(calculateVoucherDiscount(expired, 200000).ok).toBe(false);
  });
});

describe("calculateOrderSummary", () => {
  it("menghitung total pembayaran dengan benar tanpa hasil negatif", () => {
    expect(
      calculateOrderSummary({
        subtotal: 200000,
        shippingCost: 18000,
        discountAmount: 25000,
      })
    ).toEqual({
      subtotal: 200000,
      shippingCost: 18000,
      discountAmount: 25000,
      totalAmount: 193000,
    });
  });
});
