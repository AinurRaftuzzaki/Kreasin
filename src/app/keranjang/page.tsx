import type { Metadata } from "next";
import { CartView } from "@/features/cart/components/CartView";

export const metadata: Metadata = {
  title: "Keranjang Belanja",
  description:
    "Kelola produk dan desain kustom di keranjang belanja Kreasin sebelum checkout.",
};

export default function KeranjangPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Keranjang Belanja
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Periksa kembali varian, jumlah, dan preview desain sebelum melanjutkan
          ke checkout.
        </p>
      </div>

      <CartView />
    </main>
  );
}
