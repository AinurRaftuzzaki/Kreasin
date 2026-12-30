import type Konva from "konva";
import { describe, expect, it, vi } from "vitest";
import { buildExportFilename, exportStageDesignPng } from "./export-png";

describe("buildExportFilename", () => {
  it("membuat nama file PNG yang rapi dan aman", () => {
    expect(
      buildExportFilename("kaos-cotton-combed-30s", "front", "mockup")
    ).toBe("kreasin-kaos-cotton-combed-30s-front-mockup.png");
    expect(buildExportFilename("Tote Bag Kanvas!", "back", "design")).toBe(
      "kreasin-tote-bag-kanvas--back-design.png"
    );
  });
});

describe("exportStageDesignPng", () => {
  it("menyembunyikan panduan dan transformer saat ekspor lalu memulihkannya", () => {
    const guideVisible = vi.fn();
    const transformerVisible = vi.fn();
    const batchDraw = vi.fn();
    const toDataURL = vi.fn(() => "data:image/png;base64,MOCK");

    const mockStage = {
      find: (selector: string) => {
        if (selector === ".print-area-guide")
          return [{ visible: guideVisible }];
        if (selector === "Transformer")
          return [{ visible: transformerVisible }];
        return [];
      },
      batchDraw,
      toDataURL,
    } as unknown as Konva.Stage;

    const result = exportStageDesignPng(mockStage, 2);

    expect(result).toBe("data:image/png;base64,MOCK");
    expect(guideVisible).toHaveBeenNthCalledWith(1, false);
    expect(guideVisible).toHaveBeenNthCalledWith(2, true);
    expect(transformerVisible).toHaveBeenNthCalledWith(1, false);
    expect(transformerVisible).toHaveBeenNthCalledWith(2, true);
    expect(toDataURL).toHaveBeenCalledWith({
      pixelRatio: 2,
      mimeType: "image/png",
    });
  });
});
