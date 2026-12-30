import type { OrderStatus } from "@/types";

export interface OrderStatusMeta {
  label: string;
  badgeClass: string;
  stepIndex: number;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    badgeClass: "bg-zinc-100 text-zinc-700",
    stepIndex: 0,
  },
  processing: {
    label: "Diproses",
    badgeClass: "bg-sky-100 text-sky-800",
    stepIndex: 1,
  },
  shipped: {
    label: "Dikirim",
    badgeClass: "bg-amber-100 text-amber-800",
    stepIndex: 2,
  },
  completed: {
    label: "Selesai",
    badgeClass: "bg-emerald-100 text-emerald-800",
    stepIndex: 3,
  },
  cancelled: {
    label: "Dibatalkan",
    badgeClass: "bg-zinc-200 text-zinc-700",
    stepIndex: -1,
  },
  payment_failed: {
    label: "Pembayaran Gagal",
    badgeClass: "bg-red-100 text-red-700",
    stepIndex: -1,
  },
};

export const ALLOWED_ADMIN_STATUS_TRANSITIONS: Record<
  OrderStatus,
  OrderStatus[]
> = {
  pending_payment: ["processing", "cancelled", "payment_failed"],
  processing: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
  payment_failed: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  return ALLOWED_ADMIN_STATUS_TRANSITIONS[from].includes(to);
}

export function canCustomerConfirmReceived(status: OrderStatus): boolean {
  return status === "shipped";
}

export const ORDER_TIMELINE_STEPS = [
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
] as const;
