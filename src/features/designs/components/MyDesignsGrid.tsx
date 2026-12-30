"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderOpen, Paintbrush, Trash2 } from "lucide-react";

export interface SavedDesignSummary {
  id: string;
  title: string;
  front_preview_url: string | null;
  back_preview_url: string | null;
  updated_at: string;
  product_name: string;
}

interface MyDesignsGridProps {
  initialDesigns: SavedDesignSummary[];
}

export function MyDesignsGrid({ initialDesigns }: MyDesignsGridProps) {
  const [designs, setDesigns] = useState<SavedDesignSummary[]>(initialDesigns);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/designs/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal menghapus desain.");
        return;
      }
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    } catch {
      setError("Terjadi kesalahan saat menghapus desain.");
    } finally {
      setDeletingId(null);
    }
  };

  if (designs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
          <FolderOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-zinc-900">
          Belum ada desain tersimpan
        </h2>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">
          Mulai kustomisasi produk dari katalog dan simpan desainmu untuk
          dilanjutkan kapan saja.
        </p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Jelajahi Katalog
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {designs.map((design) => {
          const preview = design.front_preview_url ?? design.back_preview_url;
          const formattedDate = new Date(design.updated_at).toLocaleDateString(
            "id-ID",
            { day: "numeric", month: "short", year: "numeric" }
          );

          return (
            <article
              key={design.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs"
            >
              <div className="flex aspect-square items-center justify-center bg-zinc-100 p-4">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt={design.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Paintbrush
                    className="h-10 w-10 text-zinc-400"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-semibold text-zinc-900">
                  {design.title}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  {design.product_name} · Diperbarui {formattedDate}
                </p>

                <div className="mt-4 flex items-center gap-2 pt-2">
                  <Link
                    href={`/editor?design=${encodeURIComponent(design.id)}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
                  >
                    <Paintbrush className="h-3.5 w-3.5" aria-hidden="true" />
                    Buka di Editor
                  </Link>
                  <button
                    type="button"
                    disabled={deletingId === design.id}
                    onClick={() => handleDelete(design.id)}
                    aria-label={`Hapus desain ${design.title}`}
                    className="rounded-xl border border-zinc-200 p-2 text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
