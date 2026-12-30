"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Lock,
  Trash2,
  Type,
  Unlock,
} from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";

export function LayersPanel() {
  const activeSide = useEditorStore((s) => s.activeSide);
  const layers = useEditorStore((s) => s.layers[activeSide]);
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId);
  const selectLayer = useEditorStore((s) => s.selectLayer);
  const moveLayerUp = useEditorStore((s) => s.moveLayerUp);
  const moveLayerDown = useEditorStore((s) => s.moveLayerDown);
  const toggleLayerVisibility = useEditorStore((s) => s.toggleLayerVisibility);
  const toggleLayerLock = useEditorStore((s) => s.toggleLayerLock);
  const deleteLayer = useEditorStore((s) => s.deleteLayer);

  // Tampilkan lapisan paling atas (z-index tertinggi) terlebih dahulu
  const reversed = [...layers].reverse();

  return (
    <section
      aria-label="Urutan Lapisan"
      className="rounded-2xl border border-zinc-200 bg-white p-4"
    >
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-zinc-600" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-zinc-900">
            Lapisan ({layers.length})
          </h2>
        </div>
        <span className="text-[11px] text-zinc-500">
          {activeSide === "front" ? "Depan" : "Belakang"}
        </span>
      </div>

      {reversed.length === 0 ? (
        <p className="py-4 text-center text-xs text-zinc-500">
          Belum ada lapisan pada sisi ini.
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {reversed.map((layer, revIdx) => {
            const isTop = revIdx === 0;
            const isBottom = revIdx === reversed.length - 1;
            const isSelected = layer.id === selectedLayerId;

            return (
              <li
                key={layer.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs transition ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectLayer(layer.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  {layer.type === "text" ? (
                    <Type className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ImageIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate font-medium">{layer.name}</span>
                </button>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={isTop}
                    onClick={() => moveLayerUp(layer.id)}
                    aria-label={`Naikkan ${layer.name}`}
                    className="rounded p-1 hover:bg-black/10 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isBottom}
                    onClick={() => moveLayerDown(layer.id)}
                    aria-label={`Turunkan ${layer.name}`}
                    className="rounded p-1 hover:bg-black/10 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLayerVisibility(layer.id)}
                    aria-label={
                      layer.visible
                        ? `Sembunyikan ${layer.name}`
                        : `Tampilkan ${layer.name}`
                    }
                    className="rounded p-1 hover:bg-black/10"
                  >
                    {layer.visible ? (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLayerLock(layer.id)}
                    aria-label={
                      layer.locked
                        ? `Buka kunci ${layer.name}`
                        : `Kunci ${layer.name}`
                    }
                    className="rounded p-1 hover:bg-black/10"
                  >
                    {layer.locked ? (
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLayer(layer.id)}
                    aria-label={`Hapus ${layer.name}`}
                    className="rounded p-1 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
