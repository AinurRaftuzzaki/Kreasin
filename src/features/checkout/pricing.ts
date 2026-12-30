import { formatRupiah } from "@/lib/format";
import type { VoucherRow } from "@/types";

export const DEMO_VOUCHERS: VoucherRow[] = [
  {
    id: "voucher-kreasin10",
    code: "KREASIN10",
    discount_type: "percentage",
    discount_value: 10,
    min_order_amount: 100000,
    max_discount_amount: 30000,
    usage_limit: 100,
    used_count: 0,
    valid_from: "2025-01-01T00:00:00.000Z",
    valid_until: null,
    is_active: true,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "voucher-hemat25k",
    code: "HEMAT25K",
    discount_type: "fixed",
    discount_value: 25000,
    min_order_amount: 150000,
    max_discount_amount: null,
    usage_limit: 50,
    used_count: 0,
    valid_from: "2025-01-01T00:00:00.000Z",
    valid_until: null,
    is_active: true,
    created_at: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "voucher-welcome15",
    code: "WELCOME15",
    discount_type: "percentage",
    discount_value: 15,
    min_order_amount: 75000,
    max_discount_amount: 20000,
    usage_limit: 200,
    used_count: 0,
    valid_from: "2025-01-01T00:00:00.000Z",
    valid_until: null,
    is_active: true,
    created_at: "2025-01-01T00:00:00.000Z",
  },
];

export type VoucherCalculationResult =
  { ok: true; discountAmount: number } | { ok: false; error: string };

export function calculateVoucherDiscount(
  voucher: VoucherRow,
  subtotal: number,
  now = new Date()
): VoucherCalculationResult {
  if (!voucher.is_active) {
    return { ok: false, error: "Voucher sudah tidak aktif." };
  }

  const validFrom = new Date(voucher.valid_from);
  if (now < validFrom) {
    return { ok: false, error: "Voucher belum berlaku." };
  }

  if (voucher.valid_until && now > new Date(voucher.valid_until)) {
    return { ok: false, error: "Voucher sudah kedaluwarsa." };
  }

  if (
    voucher.usage_limit !== null &&
    voucher.used_count >= voucher.usage_limit
  ) {
    return { ok: false, error: "Kuota penggunaan voucher sudah habis." };
  }

  if (subtotal < voucher.min_order_amount) {
    return {
      ok: false,
      error: `Minimal belanja ${formatRupiah(voucher.min_order_amount)} untuk menggunakan voucher ini.`,
    };
  }

  let discount = 0;
  if (voucher.discount_type === "percentage") {
    discount = Math.floor((subtotal * voucher.discount_value) / 100);
    if (voucher.max_discount_amount !== null) {
      discount = Math.min(discount, voucher.max_discount_amount);
    }
  } else {
    discount = voucher.discount_value;
  }

  discount = Math.min(discount, subtotal);
  return { ok: true, discountAmount: Math.max(0, discount) };
}

export function calculateOrderSummary(input: {
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
}) {
  const subtotal = Math.max(0, input.subtotal);
  const shippingCost = Math.max(0, input.shippingCost);
  const discountAmount = Math.min(subtotal, Math.max(0, input.discountAmount));
  const totalAmount = subtotal - discountAmount + shippingCost;

  return {
    subtotal,
    shippingCost,
    discountAmount,
    totalAmount,
  };
}
