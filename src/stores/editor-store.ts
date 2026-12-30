import { create } from "zustand";
import {
  EDITOR_CANVAS_SIZE,
  type DesignDocumentLayers,
  type DesignLayer,
  type DesignSide,
  type ImageLayer,
  type TextLayer,
} from "@/features/editor/types";

const MAX_HISTORY = 40;

interface EditorInitPayload {
  designId?: string | null;
  designTitle?: string;
  productId: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  variantId: string;
  colorName: string;
  colorHex: string;
  layers?: DesignDocumentLayers;
}

interface AddImagePayload {
  src: string;
  width: number;
  height: number;
  name?: string;
}

interface EditorState {
  designId: string | null;
  designTitle: string;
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
  past: DesignDocumentLayers[];
  future: DesignDocumentLayers[];

  initEditor: (payload: EditorInitPayload) => void;
  setDesignMeta: (meta: {
    designId?: string | null;
    designTitle?: string;
  }) => void;
  setVariant: (variant: {
    variantId: string;
    colorName: string;
    colorHex: string;
  }) => void;
  setActiveSide: (side: DesignSide) => void;
  selectLayer: (id: string | null) => void;
  addTextLayer: (partial?: Partial<Omit<TextLayer, "id" | "type">>) => string;
  addImageLayer: (payload: AddImagePayload) => string;
  updateLayer: (id: string, patch: Partial<DesignLayer>) => void;
  deleteLayer: (id: string) => void;
  moveLayerUp: (id: string) => void;
  moveLayerDown: (id: string) => void;
  toggleLayerVisibility: (id: string) => void;
  toggleLayerLock: (id: string) => void;
  undo: () => void;
  redo: () => void;
}

function createLayerId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `layer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function cloneLayers(doc: DesignDocumentLayers): DesignDocumentLayers {
  return {
    front: doc.front.map((l) => ({ ...l })),
    back: doc.back.map((l) => ({ ...l })),
  };
}

function pushPast(
  past: DesignDocumentLayers[],
  current: DesignDocumentLayers
): DesignDocumentLayers[] {
  const next = [...past, cloneLayers(current)];
  return next.length > MAX_HISTORY
    ? next.slice(next.length - MAX_HISTORY)
    : next;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  designId: null,
  designTitle: "Desain Kustom",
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
  past: [],
  future: [],

  initEditor: (payload) =>
    set({
      designId: payload.designId ?? null,
      designTitle: payload.designTitle ?? `Desain ${payload.productName}`,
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
      past: [],
      future: [],
    }),

  setDesignMeta: (meta) =>
    set((state) => ({
      designId: meta.designId !== undefined ? meta.designId : state.designId,
      designTitle:
        meta.designTitle !== undefined ? meta.designTitle : state.designTitle,
    })),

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
    const { activeSide, layers, past, colorHex } = get();
    const sideLayers = layers[activeSide];
    const defaultColor =
      colorHex.toLowerCase() === "#18181b" ? "#ffffff" : "#18181b";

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
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: [...sideLayers, newLayer],
      },
      selectedLayerId: id,
    });

    return id;
  },

  addImageLayer: (payload) => {
    const id = createLayerId();
    const { activeSide, layers, past } = get();
    const sideLayers = layers[activeSide];

    const newLayer: ImageLayer = {
      id,
      type: "image",
      name: payload.name ?? `Gambar ${sideLayers.length + 1}`,
      src: payload.src,
      width: payload.width,
      height: payload.height,
      x: Math.round((EDITOR_CANVAS_SIZE - payload.width) / 2),
      y: Math.round((EDITOR_CANVAS_SIZE - payload.height) / 2),
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      visible: true,
      locked: false,
    };

    set({
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: [...sideLayers, newLayer],
      },
      selectedLayerId: id,
    });

    return id;
  },

  updateLayer: (id, patch) => {
    const { activeSide, layers, past } = get();
    set({
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].map((layer) =>
          layer.id === id ? ({ ...layer, ...patch } as DesignLayer) : layer
        ),
      },
    });
  },

  deleteLayer: (id) => {
    const { activeSide, layers, past, selectedLayerId } = get();
    set({
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].filter((layer) => layer.id !== id),
      },
      selectedLayerId: selectedLayerId === id ? null : selectedLayerId,
    });
  },

  moveLayerUp: (id) => {
    const { activeSide, layers, past } = get();
    const list = [...layers[activeSide]];
    const idx = list.findIndex((l) => l.id === id);
    if (idx === -1 || idx >= list.length - 1) return;

    const current = list[idx];
    const above = list[idx + 1];
    if (!current || !above) return;

    list[idx] = above;
    list[idx + 1] = current;

    set({
      past: pushPast(past, layers),
      future: [],
      layers: { ...layers, [activeSide]: list },
    });
  },

  moveLayerDown: (id) => {
    const { activeSide, layers, past } = get();
    const list = [...layers[activeSide]];
    const idx = list.findIndex((l) => l.id === id);
    if (idx <= 0) return;

    const current = list[idx];
    const below = list[idx - 1];
    if (!current || !below) return;

    list[idx] = below;
    list[idx - 1] = current;

    set({
      past: pushPast(past, layers),
      future: [],
      layers: { ...layers, [activeSide]: list },
    });
  },

  toggleLayerVisibility: (id) => {
    const { activeSide, layers, past } = get();
    set({
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].map((layer) =>
          layer.id === id ? { ...layer, visible: !layer.visible } : layer
        ),
      },
    });
  },

  toggleLayerLock: (id) => {
    const { activeSide, layers, past } = get();
    set({
      past: pushPast(past, layers),
      future: [],
      layers: {
        ...layers,
        [activeSide]: layers[activeSide].map((layer) =>
          layer.id === id ? { ...layer, locked: !layer.locked } : layer
        ),
      },
    });
  },

  undo: () => {
    const { past, future, layers } = get();
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    if (!previous) return;

    set({
      past: past.slice(0, -1),
      future: [cloneLayers(layers), ...future],
      layers: cloneLayers(previous),
      selectedLayerId: null,
    });
  },

  redo: () => {
    const { past, future, layers } = get();
    if (future.length === 0) return;

    const next = future[0];
    if (!next) return;

    set({
      past: pushPast(past, layers),
      future: future.slice(1),
      layers: cloneLayers(next),
      selectedLayerId: null,
    });
  },
}));
