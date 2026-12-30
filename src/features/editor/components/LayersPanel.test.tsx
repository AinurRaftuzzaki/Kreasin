import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useEditorStore } from "@/stores/editor-store";
import { LayersPanel } from "./LayersPanel";

describe("LayersPanel", () => {
  beforeEach(() => {
    useEditorStore.getState().initEditor({
      productId: "p-1",
      productSlug: "kaos-cotton-combed-30s",
      productName: "Kaos Cotton Combed 30s",
      categorySlug: "kaos",
      variantId: "v-1",
      colorName: "Putih",
      colorHex: "#fafafa",
    });
  });

  it("menampilkan daftar lapisan dan dapat mengubah urutan serta menghapus", () => {
    const id1 = useEditorStore.getState().addTextLayer({ name: "Lapisan A" });
    const id2 = useEditorStore.getState().addTextLayer({ name: "Lapisan B" });

    render(<LayersPanel />);

    expect(screen.getByText("Lapisan (2)")).toBeInTheDocument();
    expect(screen.getByText("Lapisan A")).toBeInTheDocument();
    expect(screen.getByText("Lapisan B")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Naikkan Lapisan A" }));
    expect(useEditorStore.getState().layers.front.map((l) => l.id)).toEqual([
      id2,
      id1,
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Hapus Lapisan A" }));
    expect(useEditorStore.getState().layers.front).toHaveLength(1);
  });
});
