export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-6 py-24">
      <span className="mb-4 inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
        Fase 1 — Setup Proyek
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
        Kreasin
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
        Toko online produk kustom untuk kaos, tote bag, dan mug. Rancang
        desainmu langsung di canvas interaktif dan lihat preview-nya sebelum
        checkout.
      </p>
    </main>
  );
}
