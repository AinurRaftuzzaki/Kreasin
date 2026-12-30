import { NextResponse } from "next/server";
import { requireAdminApi } from "@/features/admin/auth";
import { adminUpdateOrderStatusSchema } from "@/features/admin/schemas";
import { canTransitionOrderStatus } from "@/features/orders/status";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = adminUpdateOrderStatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Status pesanan tidak valid." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", id)
    .single();

  if (!existing) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  const currentStatus = existing.status as OrderStatus;
  if (!canTransitionOrderStatus(currentStatus, parsed.data.status)) {
    return NextResponse.json(
      {
        error: `Transisi status dari ${currentStatus} ke ${parsed.data.status} tidak diizinkan.`,
      },
      { status: 400 }
    );
  }

  const { data: updated, error } = await admin
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: updated });
}
