import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun Kreasin baru untuk menyimpan desain dan berbelanja.",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Buat Akun Kreasin
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Daftar gratis untuk menyimpan desain kustom dan checkout lebih cepat.
        </p>
        <div className="mt-6">
          <RegisterForm />
        </div>
      </div>
    </main>
  );
}
