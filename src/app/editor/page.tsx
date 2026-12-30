import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalogData } from "@/features/catalog/queries";
import { EditorWorkspace } from "@/features/editor/components/EditorWorkspace";
import type { DesignDocumentLayers } from "@/features/editor/types";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Editor Desain",
  description:
    "Studio canvas interaktif Kreasin untuk mendesain teks dan ilustrasi di produk kustom.",
};

interface EditorPageProps {
  searchParams: Promise<{
    product?: string;
    variant?: string;
    design?: string;
  }>;
}

async function EditorContent({ searchParams }: EditorPageProps) {
  const params = await searchParams;
  const { products } = await getCatalogData();

  let initialDesign:
    { id: string; title: string; layers: DesignDocumentLayers } | undefined;
  let designProductId: string | undefined;
  let designVariantId: string | undefined;

  if (params.design && hasSupabaseEnv()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: designRow } = await supabase
        .from("designs")
        .select("*")
        .eq("id", params.design)
        .eq("user_id", user.id)
        .single();

      if (designRow) {
        designProductId = designRow.product_id as string;
        designVariantId = (designRow.variant_id as string | null) ?? undefined;
        initialDesign = {
          id: designRow.id as string,
          title: designRow.title as string,
          layers: designRow.layers_json as DesignDocumentLayers,
        };
      }
    }
  }

  const product =
    (designProductId
      ? products.find((p) => p.id === designProductId)
      : undefined) ??
    (params.product
      ? products.find((p) => p.slug === params.product)
      : undefined) ??
    products[0];

  if (!product) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-zinc-900">
          Produk belum tersedia untuk dikustomisasi.
        </p>
      </div>
    );
  }

  return (
    <EditorWorkspace
      product={product}
      initialVariantId={designVariantId ?? params.variant}
      initialDesign={initialDesign}
    />
  );
}

export default function EditorPage({ searchParams }: EditorPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
      <Suspense
        fallback={
          <div className="h-[560px] animate-pulse rounded-3xl bg-zinc-200" />
        }
      >
        <EditorContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
