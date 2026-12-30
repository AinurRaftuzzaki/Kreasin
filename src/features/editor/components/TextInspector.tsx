"use client";

import { Image as ImageIcon, Trash2, Type } from "lucide-react";
import {
  FONT_OPTIONS,
  TEXT_COLOR_PRESETS,
  type TextLayer,
} from "@/features/editor/types";
import { useEditorStore } from "@/stores/editor-store";

export function TextInspector() {
  const activeSide = useEditorStore((s) => s.activeSide);
  const layers = useEditorStore((s) => s.layers[activeSide]);
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId);
  const updateLayer = useEditorStore((s) => s.updateLayer);
  const deleteLayer = useEditorStore((s) => s.deleteLayer);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  if (!selectedLayer) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center">
        <Type className="mx-auto h-6 w-6 text-zinc-400" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-zinc-700">
          Belum ada objek dipilih
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Klik objek di canvas, atau tambahkan teks / unggah gambar untuk mulai
          mendesain.
        </p>
      </div>
    );
  }

  if (selectedLayer.type === "image") {
    return (
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-zinc-600" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-zinc-900">
              Properti Gambar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => deleteLayer(selectedLayer.id)}
            aria-label="Hapus lapisan gambar"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Hapus
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="editor-image-opacity"
              className="text-xs font-medium text-zinc-700"
            >
              Opasitas
            </label>
            <span className="font-mono text-xs text-zinc-600">
              {Math.round(selectedLayer.opacity * 100)}%
            </span>
          </div>
          <input
            id="editor-image-opacity"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={selectedLayer.opacity}
            onChange={(e) =>
              updateLayer(selectedLayer.id, {
                opacity: Number(e.target.value),
              })
            }
            className="mt-2 w-full accent-zinc-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
          <div>
            Posisi:{" "}
            <span className="font-mono font-medium text-zinc-800">
              {selectedLayer.x}, {selectedLayer.y}
            </span>
          </div>
          <div>
            Rotasi:{" "}
            <span className="font-mono font-medium text-zinc-800">
              {selectedLayer.rotation}°
            </span>
          </div>
        </div>
      </div>
    );
  }

  const textLayer: TextLayer = selectedLayer;

  return (
    <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <h2 className="text-sm font-semibold text-zinc-900">Properti Teks</h2>
        <button
          type="button"
          onClick={() => deleteLayer(textLayer.id)}
          aria-label="Hapus lapisan teks"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Hapus
        </button>
      </div>

      <div>
        <label
          htmlFor="editor-text-content"
          className="block text-xs font-medium text-zinc-700"
        >
          Isi Teks
        </label>
        <textarea
          id="editor-text-content"
          rows={2}
          value={textLayer.text}
          onChange={(e) => updateLayer(textLayer.id, { text: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="editor-font-family"
          className="block text-xs font-medium text-zinc-700"
        >
          Jenis Huruf
        </label>
        <select
          id="editor-font-family"
          value={textLayer.fontFamily}
          onChange={(e) =>
            updateLayer(textLayer.id, { fontFamily: e.target.value })
          }
          className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font.value} value={font.value}>
              {font.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="editor-font-size"
            className="text-xs font-medium text-zinc-700"
          >
            Ukuran Font
          </label>
          <span className="font-mono text-xs text-zinc-600">
            {textLayer.fontSize}px
          </span>
        </div>
        <input
          id="editor-font-size"
          type="range"
          min={12}
          max={96}
          value={textLayer.fontSize}
          onChange={(e) =>
            updateLayer(textLayer.id, { fontSize: Number(e.target.value) })
          }
          className="mt-2 w-full accent-zinc-900"
        />
      </div>

      <div>
        <span className="block text-xs font-medium text-zinc-700">
          Warna Teks
        </span>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {TEXT_COLOR_PRESETS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => updateLayer(textLayer.id, { fill: hex })}
              aria-label={`Warna teks ${hex}`}
              aria-pressed={textLayer.fill.toLowerCase() === hex.toLowerCase()}
              className={`h-7 w-7 rounded-full border transition ${
                textLayer.fill.toLowerCase() === hex.toLowerCase()
                  ? "border-zinc-400 ring-2 ring-zinc-900 ring-offset-2"
                  : "border-zinc-300 hover:scale-110"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
          <input
            type="color"
            aria-label="Pilih warna teks kustom"
            value={textLayer.fill}
            onChange={(e) =>
              updateLayer(textLayer.id, { fill: e.target.value })
            }
            className="h-7 w-9 cursor-pointer rounded border border-zinc-300 bg-white p-0.5"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
        <div>
          Posisi:{" "}
          <span className="font-mono font-medium text-zinc-800">
            {textLayer.x}, {textLayer.y}
          </span>
        </div>
        <div>
          Rotasi:{" "}
          <span className="font-mono font-medium text-zinc-800">
            {textLayer.rotation}°
          </span>
        </div>
      </div>
    </div>
  );
}
