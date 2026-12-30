import { NextResponse } from "next/server";
import { requireAdminApi } from "@/features/admin/auth";
import { adminUpdateVariantSchema } from "@/features/admin/schemas";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminUpdateVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data varian tidak valid." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("product_variants")
    .update({
      stock: parsed.data.stock,
      price_adjustment: parsed.data.priceAdjustment,
    })
    .eq("id", parsed.data.variantId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ variant: data });
}
