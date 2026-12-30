import { DEMO_PRODUCTS, DEMO_VARIANTS } from "@/features/catalog/mock-data";
import {
  calculateOrderSummary,
  calculateVoucherDiscount,
  DEMO_VOUCHERS,
} from "@/features/checkout/pricing";
import { findCourierById } from "@/features/checkout/shipping";
import type { CreateOrderRequest, CreateOrderResponse } from "./schemas";

/**
 * Simulasi pembuatan pesanan di server untuk mode demo (tanpa Supabase aktif).
 * Tetap menghitung ulang harga, stok, ongkir, dan voucher di server.
 */
export function processDemoOrderOnServer(
  input: CreateOrderRequest
): { ok: true; order: CreateOrderResponse } | { ok: false; error: string } {
  const courier = findCourierById(input.courierId);
  if (!courier) {
    return { ok: false, error: "Kurir pengiriman tidak valid." };
  }

  let subtotal = 0;
  for (const item of input.items) {
    const variant = DEMO_VARIANTS.find(
      (v) => v.id === item.variantId && v.is_active
    );
    if (!variant) {
      return { ok: false, error: "Produk atau varian tidak ditemukan." };
    }
    const product = DEMO_PRODUCTS.find(
      (p) => p.id === variant.product_id && p.is_active
    );
    if (!product) {
      return { ok: false, error: "Produk tidak tersedia." };
    }
    if (variant.stock < item.quantity) {
      return {
        ok: false,
        error: `Stok tidak mencukupi untuk ${product.name} (${variant.color_name} - ${variant.size}).`,
      };
    }

    const unitPrice = product.base_price + variant.price_adjustment;
    subtotal += unitPrice * item.quantity;
  }

  let discountAmount = 0;
  if (input.voucherCode && input.voucherCode.trim() !== "") {
    const code = input.voucherCode.trim().toUpperCase();
    const voucher = DEMO_VOUCHERS.find((v) => v.code === code);
    if (!voucher) {
      return { ok: false, error: "Kode voucher tidak ditemukan." };
    }
    const calc = calculateVoucherDiscount(voucher, subtotal);
    if (!calc.ok) {
      return { ok: false, error: calc.error };
    }
    discountAmount = calc.discountAmount;
  }

  const summary = calculateOrderSummary({
    subtotal,
    shippingCost: courier.cost,
    discountAmount,
  });

  const isPaid = input.paymentOutcome === "success";
  const randomSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const orderId = `demo-${Date.now()}`;

  return {
    ok: true,
    order: {
      orderId,
      orderNumber: `KRS-DEMO-${randomSuffix}`,
      status: isPaid ? "processing" : "payment_failed",
      paymentStatus: isPaid ? "paid" : "failed",
      subtotal: summary.subtotal,
      discountAmount: summary.discountAmount,
      shippingCost: summary.shippingCost,
      totalAmount: summary.totalAmount,
      isDemoOrder: true,
    },
  };
}
