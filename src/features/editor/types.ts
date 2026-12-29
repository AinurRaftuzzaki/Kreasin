export type DesignSide = "front" | "back";

export interface BaseLayer {
  id: string;
  name: string;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
}

export interface TextLayer extends BaseLayer {
  type: "text";
  text: string;
  fontSize: number;
  fontFamily: string;
  fill: string;
}

export interface ImageLayer extends BaseLayer {
  type: "image";
  src: string;
  width: number;
  height: number;
}

export type DesignLayer = TextLayer | ImageLayer;

export interface DesignDocumentLayers {
  front: DesignLayer[];
  back: DesignLayer[];
}

export const EDITOR_CANVAS_SIZE = 500;

export const FONT_OPTIONS = [
  { label: "Sans Modern", value: "Arial, sans-serif" },
  { label: "Serif Klasik", value: "Georgia, serif" },
  { label: "Mono Teknis", value: "'Courier New', monospace" },
  { label: "Display Tebal", value: "Impact, sans-serif" },
] as const;

export const TEXT_COLOR_PRESETS = [
  "#18181b",
  "#ffffff",
  "#ef4444",
  "#2563eb",
  "#eab308",
  "#16a34a",
  "#9333ea",
  "#f97316",
] as const;
