import { describe, expect, it } from "vitest";
import { processDemoOrderOnServer } from "./server-checkout";

const BASE_ADDRESS = {
  shippingName: "Budi Santoso",
  shippingPhone: "081234567890",
  shippingAddress: "Jl. Merdeka No. 12, Bandung",
  shippingCity: "Bandung",
  shippingPostalCode: "40132",
  courierId: "jne-reg",
};

describe("processDemoOrderOnServer", () => {
  it("menghitung ulang harga, ongkir, dan diskon voucher di server", () => {
    // v-4 adalah Kaos Cotton Combed 30s Hitam XL (89.000 + 5.000 = 94.000) x 2 = 188.000
    // Voucher KREASIN10 => 10% = 18.800, JNE Reguler = 18.000 => Total = 187.200
    const res = processDemoOrderOnServer({
      ...BASE_ADDRESS,
      voucherCode: "KREASIN10",
      paymentOutcome: "success",
      items: [{ variantId: "v-4", quantity: 2 }],
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.order.subtotal).toBe(188000);
      expect(res.order.discountAmount).toBe(18800);
      expect(res.order.shippingCost).toBe(18000);
      expect(res.order.totalAmount).toBe(187200);
      expect(res.order.status).toBe("processing");
      expect(res.order.paymentStatus).toBe("paid");
    }
  });

  it("menolak pesanan jika jumlah melebihi stok varian", () => {
    const res = processDemoOrderOnServer({
      ...BASE_ADDRESS,
      paymentOutcome: "success",
      items: [{ variantId: "v-4", quantity: 999 }],
    });

    expect(res.ok).toBe(false);
  });

  it("mengembalikan status payment_failed ketika simulasi pembayaran gagal", () => {
    const res = processDemoOrderOnServer({
      ...BASE_ADDRESS,
      paymentOutcome: "failed",
      items: [{ variantId: "v-1", quantity: 1 }],
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.order.status).toBe("payment_failed");
      expect(res.order.paymentStatus).toBe("failed");
    }
  });
});
