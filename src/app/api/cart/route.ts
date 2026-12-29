import { NextResponse } from "next/server";
import { z } from "zod";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { makeCartItemKey, type CartItem } from "@/stores/cart-store";

const syncItemSchema = z.object({
  variantId: z.string().uuid(),
  designId: z.string().uuid().nullable().optional(),
  quantity: z.number().int().positive(),
});

const syncPayloadSchema = z.object({
  items: z.array(syncItemSchema),
});

const upsertItemSchema = z.object({
  variantId: z.string().uuid(),
  designId: z.string().uuid().nullable().optional(),
  quantity: z.number().int().min(0),
});

interface DbCartRow {
  variant_id: string;
  design_id: string | null;
  quantity: number;
  product_variants: {
    id: string;
    sku: string;
    color_name: string;
    color_hex: string;
    size: string;
    price_adjustment: number;
    stock: number;
    products: {
      id: string;
      slug: string;
      name: string;
      base_price: number;
      categories: { slug: string } | null;
    } | null;
  } | null;
  designs: {
    id: string;
    title: string;
    front_preview_url: string | null;
  } | null;
}

function mapDbRowToCartItem(row: DbCartRow): CartItem | null {
  const variant = row.product_variants;
  const product = variant?.products;
  if (!variant || !product) return null;

  return {
    key: makeCartItemKey(variant.id, row.design_id),
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    categorySlug: product.categories?.slug ?? "kaos",
    variantId: variant.id,
    sku: variant.sku,
    colorName: variant.color_name,
    colorHex: variant.color_hex,
    size: variant.size,
    unitPrice: product.base_price + variant.price_adjustment,
    maxStock: variant.stock,
    quantity: Math.min(row.quantity, Math.max(1, variant.stock)),
    designId: row.design_id,
    designTitle: row.designs?.title ?? null,
    designPreviewUrl: row.designs?.front_preview_url ?? null,
  };
}

async function fetchUserCart(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select(
      `
      variant_id,
      design_id,
      quantity,
      product_variants (
        id,
        sku,
        color_name,
        color_hex,
        size,
        price_adjustment,
        stock,
        products (
          id,
          slug,
          name,
          base_price,
          categories ( slug )
        )
      ),
      designs (
        id,
        title,
        front_preview_url
      )
    `
    )
    .eq("user_id", userId);

  if (error || !data) {
    return [];
  }

  return (data as unknown as DbCartRow[])
    .map(mapDbRowToCartItem)
    .filter((item): item is CartItem => item !== null);
}

export async function POST(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ synced: false, items: null });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = syncPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  for (const guestItem of parsed.data.items) {
    const designId = guestItem.designId ?? null;
    let query = supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("variant_id", guestItem.variantId);

    query = designId
      ? query.eq("design_id", designId)
      : query.is("design_id", null);

    const { data: existing } = await query.maybeSingle();

    if (existing) {
      await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + guestItem.quantity })
        .eq("id", existing.id);
    } else {
      await supabase.from("cart_items").insert({
        user_id: user.id,
        variant_id: guestItem.variantId,
        design_id: designId,
        quantity: guestItem.quantity,
      });
    }
  }

  const merged = await fetchUserCart(user.id);
  return NextResponse.json({ synced: true, items: merged });
}

export async function PUT(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ synced: false });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = upsertItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const designId = parsed.data.designId ?? null;
  let query = supabase
    .from("cart_items")
    .select("id")
    .eq("user_id", user.id)
    .eq("variant_id", parsed.data.variantId);

  query = designId
    ? query.eq("design_id", designId)
    : query.is("design_id", null);

  const { data: existing } = await query.maybeSingle();

  if (parsed.data.quantity <= 0) {
    if (existing) {
      await supabase.from("cart_items").delete().eq("id", existing.id);
    }
    return NextResponse.json({ synced: true });
  }

  if (existing) {
    await supabase
      .from("cart_items")
      .update({ quantity: parsed.data.quantity })
      .eq("id", existing.id);
  } else {
    await supabase.from("cart_items").insert({
      user_id: user.id,
      variant_id: parsed.data.variantId,
      design_id: designId,
      quantity: parsed.data.quantity,
    });
  }

  return NextResponse.json({ synced: true });
}

export async function DELETE() {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ synced: false });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await supabase.from("cart_items").delete().eq("user_id", user.id);
  return NextResponse.json({ synced: true });
}
