import { NextResponse } from "next/server";
import { requireAdminApi } from "@/features/admin/auth";
import { adminCreateProductSchema } from "@/features/admin/schemas";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminCreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data produk tidak valid." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data: product, error: prodErr } = await admin
    .from("products")
    .insert({
      category_id: parsed.data.categoryId,
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      base_price: parsed.data.basePrice,
      is_customizable: parsed.data.isCustomizable,
      is_active: true,
    })
    .select("*")
    .single();

  if (prodErr || !product) {
    return NextResponse.json(
      { error: prodErr?.message ?? "Gagal membuat produk." },
      { status: 400 }
    );
  }

  const v = parsed.data.initialVariant;
  const { error: varErr } = await admin.from("product_variants").insert({
    product_id: product.id,
    sku: v.sku,
    color_name: v.colorName,
    color_hex: v.colorHex,
    size: v.size,
    stock: v.stock,
    price_adjustment: v.priceAdjustment,
    front_mockup_url: v.frontMockupUrl ?? null,
    is_active: true,
  });

  if (varErr) {
    await admin.from("products").delete().eq("id", product.id);
    return NextResponse.json({ error: varErr.message }, { status: 400 });
  }

  return NextResponse.json({ product }, { status: 201 });
}
