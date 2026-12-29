import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke akun Kreasin untuk menyimpan desain dan melacak pesanan.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialError =
    params.error === "auth_callback_failed"
      ? "Verifikasi sesi gagal. Silakan masuk kembali."
      : undefined;

  return <LoginForm nextPath={params.next} initialError={initialError} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Masuk ke Kreasin
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Lanjutkan mendesain produk kustom atau pantau pesananmu.
        </p>
        <div className="mt-6">
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-lg bg-zinc-100" />
            }
          >
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
