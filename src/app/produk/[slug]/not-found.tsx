import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">
        Produk Tidak Ditemukan
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        Produk yang kamu cari mungkin sudah tidak tersedia atau tautannya salah.
      </p>
      <Link
        href="/katalog"
        className="mt-6 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
      >
        Kembali ke Katalog
      </Link>
    </main>
  );
}
