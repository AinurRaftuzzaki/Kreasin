import type Konva from "konva";
import { EDITOR_CANVAS_SIZE, type DesignSide } from "./types";

export function buildExportFilename(
  productSlug: string,
  side: DesignSide,
  mode: "mockup" | "design" = "mockup"
): string {
  const safeSlug = productSlug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  return `kreasin-${safeSlug}-${side}-${mode}.png`;
}

export function exportStageDesignPng(
  stage: Konva.Stage,
  pixelRatio = 2
): string {
  const guideNodes = stage.find(".print-area-guide");
  const transformers = stage.find("Transformer");

  guideNodes.forEach((n) => n.visible(false));
  transformers.forEach((n) => n.visible(false));
  stage.batchDraw();

  try {
    return stage.toDataURL({
      pixelRatio,
      mimeType: "image/png",
    });
  } finally {
    guideNodes.forEach((n) => n.visible(true));
    transformers.forEach((n) => n.visible(true));
    stage.batchDraw();
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal memuat gambar untuk ekspor."));
    img.src = src;
  });
}

export async function exportCompositeMockupPng(
  svgElement: SVGSVGElement | null,
  stage: Konva.Stage,
  pixelRatio = 2
): Promise<string> {
  const designDataUrl = exportStageDesignPng(stage, pixelRatio);
  if (!svgElement) {
    return designDataUrl;
  }

  const size = EDITOR_CANVAS_SIZE * pixelRatio;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return designDataUrl;
  }

  // Latar belakang netral terang
  ctx.fillStyle = "#f4f4f5";
  ctx.fillRect(0, 0, size, size);

  // Render SVG mockup ke canvas
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgElement);
  const svgBlob = new Blob([svgString], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const [svgImg, designImg] = await Promise.all([
      loadImage(svgUrl),
      loadImage(designDataUrl),
    ]);

    const padding = Math.round(16 * pixelRatio);
    ctx.drawImage(
      svgImg,
      padding,
      padding,
      size - padding * 2,
      size - padding * 2
    );
    ctx.drawImage(designImg, 0, 0, size, size);

    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
