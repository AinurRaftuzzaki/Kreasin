import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-zinc-900">Kreasin</p>
          <p className="mt-1 text-xs text-zinc-500">
            Proyek portofolio e-commerce produk kustom. Pembayaran dan kurir
            bersifat simulasi.
          </p>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap gap-5 text-xs font-medium text-zinc-600"
        >
          <Link href="/katalog" className="hover:text-zinc-900">
            Katalog
          </Link>
          <Link href="/editor" className="hover:text-zinc-900">
            Editor Desain
          </Link>
          <Link href="/keranjang" className="hover:text-zinc-900">
            Keranjang
          </Link>
          <Link href="/pesanan" className="hover:text-zinc-900">
            Pesanan
          </Link>
        </nav>
      </div>
    </footer>
  );
}
