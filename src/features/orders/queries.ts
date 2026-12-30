import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { OrderItemRow, OrderRow } from "@/types";

export interface OrderWithItems extends OrderRow {
  order_items: OrderItemRow[];
}

export async function getUserOrders(userId: string): Promise<OrderWithItems[]> {
  if (!hasSupabaseEnv()) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as unknown as OrderWithItems[];
}

export async function getOrderDetailForUser(
  orderId: string,
  userId: string
): Promise<OrderWithItems | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq("id", orderId)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as unknown as OrderWithItems;
}
