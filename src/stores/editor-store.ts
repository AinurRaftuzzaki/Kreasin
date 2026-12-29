import { create } from "zustand";
import {
  EDITOR_CANVAS_SIZE,
  type DesignDocumentLayers,
  type DesignLayer,
  type DesignSide,
  type TextLayer,
} from "@/features/editor/types";

interface EditorInitPayload {
  productId: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  variantId: string;
  colorName: string;
  colorHex: string;
  layers?: DesignDocumentLayers;
}

interface EditorState {
  productId: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  variantId: string;
  colorName: string;
  colorHex: string;
  activeSide: DesignSide;
  layers: DesignDocumentLayers;
  selectedLayerId: string | null;

  initEditor: (payload: EditorInitPayload) => void;
  setVariant: (variant: {
    variantId: string;
    colorName: string;
    colorHex: string;
  }) => void;
  setActiveSide: (side: DesignSide) => void;
  selectLayer: (id: string | null) => void;
  addTextLayer: (partial?: Partial<Omit<TextLayer, "id" | "type">>) => string;
  updateLayer: (id: string, patch: Partial<DesignLayer>) => void;
  deleteLayer: (id: string) => void;
}

function createLayerId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `layer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  productId: "",
  productSlug: "",
  productName: "",
  categorySlug: "kaos",
  variantId: "",
  colorName: "Putih",
  colorHex: "#fafafa",
  activeSide: "front",
  layers: { front: [], back: [] },
  selectedLayerId: null,

  initEditor: (payload) =>
    set({
      productId: payload.productId,
      productSlug: payload.productSlug,
      productName: payload.productName,
      categorySlug: payload.categorySlug,
      variantId: payload.variantId,
      colorName: payload.colorName,
      colorHex: payload.colorHex,
      activeSide: "front",
      layers: payload.layers ?? { front: [], back: [] },
      selectedLayerId: null,
    }),

  setVariant: (variant) =>
    set({
      variantId: variant.variantId,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
    }),

  setActiveSide: (side) =>
    set({
      activeSide: side,
      selectedLayerId: null,
    }),

  selectLayer: (id) => set({ selectedLayerId: id }),

  addTextLayer: (partial) => {
    const id = createLayerId();
    const { activeSide, layers } = get();
    const sideLayers = layers[activeSide];
    const defaultColor =
      get().colorHex.toLowerCase() === "#18181b" ? "#ffffff" : "#18181b";

    const newLayer: TextLayer = {
      id,
      type: "text",
      name: partial?.name ?? `Teks ${sideLayers.length + 1}`,
      text: partial?.text ?? "Desain Kreasin",
      x: partial?.x ?? EDITOR_CANVAS_SIZE * 0.3,
      y: partial?.y ?? EDITOR_CANVAS_SIZE * 0.42,
      fontSize: partial?.fontSize ?? 28,
      fontFamily: partial?.fontFamily ?? "Arial, sans-serif",
      fill: partial?.fill ?? defaultColor,
      rotation: partial?.rotation ?? 0,
      scaleX: partial?.scaleX ?? 1,
      scaleY: partial?.scaleY ?? 1,
      opacity: partial?.opacity ?? 1,
      visible: partial?.visible ?? true,
      locked: partial?.locked ?? false,
    };

    set({
      layers: {
        ...layers,
        [activeSide]: [...sideLayers, newLayer],
      },
      selectedLayerId: id,
    });

    return id;
  },

  updateLayer: (id, patch) => {
    const { activeSide, layers } = get();
    set({
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].map((layer) =>
          layer.id === id ? ({ ...layer, ...patch } as DesignLayer) : layer
        ),
      },
    });
  },

  deleteLayer: (id) => {
    const { activeSide, layers, selectedLayerId } = get();
    set({
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].filter((layer) => layer.id !== id),
      },
      selectedLayerId: selectedLayerId === id ? null : selectedLayerId,
    });
  },
}));
