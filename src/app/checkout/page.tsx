import type { Metadata } from "next";
import { CheckoutView } from "@/features/checkout/components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Lengkapi alamat pengiriman, pilih kurir simulasi, dan gunakan kode voucher di Kreasin.",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Lengkapi detail pengiriman dan periksa ringkasan biaya sebelum
          melakukan pembayaran simulasi.
        </p>
      </div>

      <CheckoutView />
    </main>
  );
}
