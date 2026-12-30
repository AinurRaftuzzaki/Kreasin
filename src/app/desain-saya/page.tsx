import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAuth } from "@/features/auth/server";
import {
  MyDesignsGrid,
  type SavedDesignSummary,
} from "@/features/designs/components/MyDesignsGrid";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Desain Saya",
  description:
    "Lihat, buka kembali di editor, atau kelola desain kustom yang sudah kamu simpan.",
};

interface DbDesignSummaryRow {
  id: string;
  title: string;
  front_preview_url: string | null;
  back_preview_url: string | null;
  updated_at: string;
  products: { name: string } | null;
}

async function MyDesignsContent() {
  const session = await requireAuth("/desain-saya");

  let designs: SavedDesignSummary[] = [];
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("designs")
      .select(
        `
        id,
        title,
        front_preview_url,
        back_preview_url,
        updated_at,
        products ( name )
      `
      )
      .eq("user_id", session.userId)
      .order("updated_at", { ascending: false });

    designs = ((data ?? []) as unknown as DbDesignSummaryRow[]).map((row) => ({
      id: row.id,
      title: row.title,
      front_preview_url: row.front_preview_url,
      back_preview_url: row.back_preview_url,
      updated_at: row.updated_at,
      product_name: row.products?.name ?? "Produk Kustom",
    }));
  }

  return <MyDesignsGrid initialDesigns={designs} />;
}

export default function DesainSayaPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Desain Saya
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Buka kembali desain tersimpan di editor atau hapus yang tidak
          diperlukan.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl bg-zinc-200"
              />
            ))}
          </div>
        }
      >
        <MyDesignsContent />
      </Suspense>
    </main>
  );
}
