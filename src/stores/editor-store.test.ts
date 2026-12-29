import { beforeEach, describe, expect, it } from "vitest";
import { useEditorStore } from "./editor-store";

describe("useEditorStore", () => {
  beforeEach(() => {
    useEditorStore.getState().initEditor({
      productId: "p-1",
      productSlug: "kaos-cotton-combed-30s",
      productName: "Kaos Cotton Combed 30s",
      categorySlug: "kaos",
      variantId: "v-1",
      colorName: "Hitam",
      colorHex: "#18181b",
    });
  });

  it("menambahkan lapisan teks baru pada sisi aktif dan memilihnya", () => {
    const id = useEditorStore.getState().addTextLayer({ text: "Halo Kreasin" });
    const state = useEditorStore.getState();

    expect(state.selectedLayerId).toBe(id);
    expect(state.layers.front).toHaveLength(1);
    expect(state.layers.front[0]?.type).toBe("text");
    if (state.layers.front[0]?.type === "text") {
      expect(state.layers.front[0].text).toBe("Halo Kreasin");
      // Background gelap otomatis memilih warna teks putih
      expect(state.layers.front[0].fill).toBe("#ffffff");
    }
  });

  it("memperbarui properti transformasi dan gaya teks, serta menghapus lapisan", () => {
    const id = useEditorStore.getState().addTextLayer();
    useEditorStore.getState().updateLayer(id, {
      x: 120,
      y: 160,
      rotation: 15,
      fontSize: 42,
      fill: "#ef4444",
    });

    const layer = useEditorStore.getState().layers.front[0];
    expect(layer?.x).toBe(120);
    expect(layer?.rotation).toBe(15);
    if (layer?.type === "text") {
      expect(layer.fontSize).toBe(42);
      expect(layer.fill).toBe("#ef4444");
    }

    useEditorStore.getState().deleteLayer(id);
    expect(useEditorStore.getState().layers.front).toHaveLength(0);
    expect(useEditorStore.getState().selectedLayerId).toBeNull();
  });

  it("memisahkan lapisan antara sisi depan dan sisi belakang", () => {
    useEditorStore.getState().addTextLayer({ text: "Depan" });
    useEditorStore.getState().setActiveSide("back");
    useEditorStore.getState().addTextLayer({ text: "Belakang" });

    const state = useEditorStore.getState();
    expect(state.layers.front).toHaveLength(1);
    expect(state.layers.back).toHaveLength(1);
  });
});
