import { describe, expect, it } from "vitest";
import type { OrderWithItems } from "@/features/orders/queries";
import { computeAdminStats } from "./analytics";

const makeOrder = (
  id: string,
  status: OrderWithItems["status"],
  paymentStatus: OrderWithItems["payment_status"],
  totalAmount: number,
  productName: string,
  quantity: number
): OrderWithItems => ({
  id,
  order_number: `KRS-${id}`,
  user_id: "u-1",
  status,
  payment_status: paymentStatus,
  shipping_name: "Budi",
  shipping_phone: "081234567890",
  shipping_address: "Jl. Test",
  shipping_city: "Bandung",
  shipping_postal_code: "40132",
  courier_code: "JNE",
  courier_service: "Reguler",
  shipping_cost: 18000,
  voucher_id: null,
  voucher_code: null,
  subtotal: totalAmount - 18000,
  discount_amount: 0,
  total_amount: totalAmount,
  created_at: "2026-12-30T10:00:00.000Z",
  updated_at: "2026-12-30T10:00:00.000Z",
  order_items: [
    {
      id: `oi-${id}`,
      order_id: id,
      product_id: `p-${productName}`,
      variant_id: "v-1",
      design_id: null,
      product_name: productName,
      variant_label: "Hitam · M",
      unit_price: 50000,
      quantity,
      subtotal: quantity * 50000,
      custom_design_snapshot: null,
      front_render_url: null,
      back_render_url: null,
      created_at: "2026-12-30T10:00:00.000Z",
    },
  ],
});

describe("computeAdminStats", () => {
  it("menghitung total pendapatan hanya dari pesanan lunas dan mengurutkan produk terlaris", () => {
    const orders: OrderWithItems[] = [
      makeOrder("1", "processing", "paid", 118000, "Kaos Combed", 2),
      makeOrder("2", "completed", "paid", 168000, "Tote Bag", 3),
      makeOrder("3", "payment_failed", "failed", 999000, "Mug Keramik", 10),
    ];

    const stats = computeAdminStats(orders);
    expect(stats.totalRevenue).toBe(286000);
    expect(stats.totalOrders).toBe(3);
    expect(stats.processingOrders).toBe(1);
    expect(stats.topProducts.map((p) => p.productName)).toEqual([
      "Tote Bag",
      "Kaos Combed",
    ]);
  });
});
