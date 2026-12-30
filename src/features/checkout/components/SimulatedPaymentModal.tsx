"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface SimulatedPaymentModalProps {
  open: boolean;
  totalAmount: number;
  isSubmitting: boolean;
  onClose: () => void;
  onSelectOutcome: (outcome: "success" | "failed") => void;
}

const DEMO_METHODS = [
  { id: "va", label: "Virtual Account Simulasi (BCA / Mandiri / BRI)" },
  { id: "qris", label: "QRIS Simulasi Instan" },
  { id: "ewallet", label: "E-Wallet Simulasi (GoPay / OVO / DANA)" },
] as const;

export function SimulatedPaymentModal({
  open,
  totalAmount,
  isSubmitting,
  onClose,
  onSelectOutcome,
}: SimulatedPaymentModalProps) {
  const [method, setMethod] = useState<string>("va");

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-payment-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-zinc-800" aria-hidden="true" />
            <h2
              id="sim-payment-title"
              className="text-base font-bold text-zinc-900"
            >
              Simulasi Pembayaran (Demo)
            </h2>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-900">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>
              <strong>Ini hanya simulasi demo.</strong> Tidak ada uang sungguhan
              yang diproses dan jangan memasukkan data kartu asli.
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-50 p-4 text-center">
            <p className="text-xs text-zinc-500">
              Total Tagihan (Dihitung Server)
            </p>
            <p className="mt-1 text-2xl font-bold text-zinc-900">
              {formatRupiah(totalAmount)}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-700">
              Pilih Metode Simulasi
            </p>
            {DEMO_METHODS.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                  method === m.id
                    ? "border-zinc-900 bg-zinc-50 text-zinc-900"
                    : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <input
                  type="radio"
                  name="sim-method"
                  value={m.id}
                  checked={method === m.id}
                  onChange={() => setMethod(m.id)}
                  className="accent-zinc-900"
                />
                {m.label}
              </label>
            ))}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onSelectOutcome("success")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              )}
              Simulasikan Pembayaran Berhasil
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onSelectOutcome("failed")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Simulasikan Pembayaran Gagal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
