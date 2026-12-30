import { NextResponse } from "next/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { decodePngDataUrl, saveDesignSchema } from "@/features/designs/schemas";

export async function GET() {
  if (!hasSupabaseEnv()) {
    return NextResponse.json({ designs: [], isDemoData: true });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("designs")
    .select(
      `
      id,
      title,
      product_id,
      variant_id,
      front_preview_url,
      back_preview_url,
      updated_at,
      products ( name, slug )
    `
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ designs: data ?? [], isDemoData: false });
}

export async function POST(request: Request) {
  if (!hasSupabaseEnv()) {
    return NextResponse.json(
      {
        error:
          "Supabase belum dikonfigurasi. Lengkapi .env.local untuk menyimpan desain ke cloud.",
      },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menyimpan desain." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = saveDesignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Payload tidak valid." },
      { status: 400 }
    );
  }

  const designId = parsed.data.id ?? crypto.randomUUID();
  let frontPreviewUrl: string | null = null;
  let backPreviewUrl: string | null = null;

  if (parsed.data.frontPreviewDataUrl) {
    const buffer = decodePngDataUrl(parsed.data.frontPreviewDataUrl);
    if (!buffer) {
      return NextResponse.json(
        { error: "Render PNG depan tidak valid atau melebihi 5 MB." },
        { status: 400 }
      );
    }

    const storagePath = `${user.id}/${designId}-front.png`;
    const { error: uploadError } = await supabase.storage
      .from("design-renders")
      .upload(storagePath, buffer, {
        contentType: "image/png",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Gagal mengunggah preview depan: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: signed } = await supabase.storage
      .from("design-renders")
      .createSignedUrl(storagePath, 60 * 60 * 24 * 7);
    frontPreviewUrl = signed?.signedUrl ?? storagePath;
  }

  if (parsed.data.backPreviewDataUrl) {
    const buffer = decodePngDataUrl(parsed.data.backPreviewDataUrl);
    if (!buffer) {
      return NextResponse.json(
        { error: "Render PNG belakang tidak valid atau melebihi 5 MB." },
        { status: 400 }
      );
    }

    const storagePath = `${user.id}/${designId}-back.png`;
    const { error: uploadError } = await supabase.storage
      .from("design-renders")
      .upload(storagePath, buffer, {
        contentType: "image/png",
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Gagal mengunggah preview belakang: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: signed } = await supabase.storage
      .from("design-renders")
      .createSignedUrl(storagePath, 60 * 60 * 24 * 7);
    backPreviewUrl = signed?.signedUrl ?? storagePath;
  }

  const { data: saved, error: dbError } = await supabase
    .from("designs")
    .upsert(
      {
        id: designId,
        user_id: user.id,
        product_id: parsed.data.productId,
        variant_id: parsed.data.variantId ?? null,
        title: parsed.data.title,
        layers_json: parsed.data.layers,
        ...(frontPreviewUrl ? { front_preview_url: frontPreviewUrl } : {}),
        ...(backPreviewUrl ? { back_preview_url: backPreviewUrl } : {}),
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ design: saved });
}
