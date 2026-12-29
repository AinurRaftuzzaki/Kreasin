import Link from "next/link";
import { ArrowRight, Layers, Palette, ShieldCheck } from "lucide-react";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-16 sm:py-24">
      <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
            Studio Kustomisasi Produk
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
            Kreasin
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Rancang kaos, tote bag, dan mug dengan desainmu sendiri. Atur teks,
            unggah ilustrasi, dan lihat preview langsung di mockup sebelum
            checkout.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/katalog"
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Jelajahi Katalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              Buat Akun Gratis
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-8 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Palette
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Editor Canvas
                </p>
                <p className="text-xs text-zinc-500">
                  Teks, gambar, lapisan &amp; undo/redo
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Preview Langsung
                </p>
                <p className="text-xs text-zinc-500">
                  Ganti warna &amp; sisi depan/belakang
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-800"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  Checkout Aman
                </p>
                <p className="text-xs text-zinc-500">
                  Validasi harga &amp; stok di server
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center rounded-2xl bg-zinc-50 p-4">
            <ProductSvgMockup
              categorySlug="kaos"
              colorHex="#18181b"
              className="h-28 w-28"
            />
            <span className="mt-2 text-xs font-medium text-zinc-700">Kaos</span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-zinc-50 p-4">
            <ProductSvgMockup
              categorySlug="tote-bag"
              colorHex="#f5f0e6"
              className="h-28 w-28"
            />
            <span className="mt-2 text-xs font-medium text-zinc-700">
              Tote Bag
            </span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-zinc-50 p-4">
            <ProductSvgMockup
              categorySlug="mug"
              colorHex="#fafafa"
              className="h-28 w-28"
            />
            <span className="mt-2 text-xs font-medium text-zinc-700">Mug</span>
          </div>
        </div>
      </section>
    </main>
  );
}
