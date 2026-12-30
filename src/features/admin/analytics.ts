import type { OrderWithItems } from "@/features/orders/queries";

export interface TopProductStat {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface AdminDashboardStats {
  totalRevenue: number;
  totalOrders: number;
  processingOrders: number;
  topProducts: TopProductStat[];
}

export function computeAdminStats(
  orders: OrderWithItems[]
): AdminDashboardStats {
  let totalRevenue = 0;
  let processingOrders = 0;
  const productMap = new Map<string, TopProductStat>();

  for (const order of orders) {
    if (order.status === "processing") {
      processingOrders += 1;
    }

    if (order.payment_status === "paid" && order.status !== "cancelled") {
      totalRevenue += order.total_amount;

      for (const item of order.order_items) {
        const existing = productMap.get(item.product_id);
        if (existing) {
          existing.quantitySold += item.quantity;
          existing.revenue += item.subtotal;
        } else {
          productMap.set(item.product_id, {
            productId: item.product_id,
            productName: item.product_name,
            quantitySold: item.quantity,
            revenue: item.subtotal,
          });
        }
      }
    }
  }

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 5);

  return {
    totalRevenue,
    totalOrders: orders.length,
    processingOrders,
    topProducts,
  };
}
