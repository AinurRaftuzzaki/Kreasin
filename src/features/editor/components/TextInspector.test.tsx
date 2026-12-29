import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useEditorStore } from "@/stores/editor-store";
import { TextInspector } from "./TextInspector";

describe("TextInspector", () => {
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

  it("menampilkan pesan kosong saat belum ada lapisan dipilih", () => {
    render(<TextInspector />);
    expect(screen.getByText(/Belum ada objek dipilih/i)).toBeInTheDocument();
  });

  it("mengubah isi teks dan menghapus lapisan yang dipilih", () => {
    useEditorStore.getState().addTextLayer({ text: "Awal" });
    render(<TextInspector />);

    const textarea = screen.getByLabelText("Isi Teks");
    fireEvent.change(textarea, { target: { value: "Baru" } });

    const layer = useEditorStore.getState().layers.front[0];
    expect(layer?.type === "text" && layer.text).toBe("Baru");

    fireEvent.click(screen.getByRole("button", { name: "Hapus lapisan teks" }));
    expect(useEditorStore.getState().layers.front).toHaveLength(0);
  });
});
