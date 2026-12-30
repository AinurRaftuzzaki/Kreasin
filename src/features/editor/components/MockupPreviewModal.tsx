"use client";

import { Download, X } from "lucide-react";

interface MockupPreviewModalProps {
  open: boolean;
  previewUrl: string | null;
  productName: string;
  sideLabel: string;
  onClose: () => void;
  onDownload: () => void;
}

export function MockupPreviewModal({
  open,
  previewUrl,
  productName,
  sideLabel,
  onClose,
  onDownload,
}: MockupPreviewModalProps) {
  if (!open || !previewUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mockup-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2
              id="mockup-preview-title"
              className="text-base font-bold text-zinc-900"
            >
              Preview Mockup ({sideLabel})
            </h2>
            <p className="text-xs text-zinc-500">{productName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-zinc-100 p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={`Preview ${productName} ${sideLabel}`}
            className="mx-auto aspect-square w-full max-w-sm rounded-2xl border border-zinc-200 bg-white object-contain shadow-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-zinc-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh PNG
          </button>
        </div>
      </div>
    </div>
  );
}
