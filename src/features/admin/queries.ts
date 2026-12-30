import { getCatalogData } from "@/features/catalog/queries";
import type { CatalogProduct } from "@/features/catalog/types";
import type { OrderWithItems } from "@/features/orders/queries";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CategoryRow } from "@/types";
import { computeAdminStats, type AdminDashboardStats } from "./analytics";

export interface AdminDashboardData {
  products: CatalogProduct[];
  categories: CategoryRow[];
  orders: OrderWithItems[];
  stats: AdminDashboardStats;
  isDemoData: boolean;
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const catalog = await getCatalogData();
  let orders: OrderWithItems[] = [];

  if (hasSupabaseEnv()) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("orders")
        .select(
          `
          *,
          order_items (*)
        `
        )
        .order("created_at", { ascending: false })
        .limit(100);

      if (data) {
        orders = data as unknown as OrderWithItems[];
      }
    } catch {
      orders = [];
    }
  }

  return {
    products: catalog.products,
    categories: catalog.categories,
    orders,
    stats: computeAdminStats(orders),
    isDemoData: catalog.isDemoData,
  };
}
