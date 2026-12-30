import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MyDesignsGrid } from "./MyDesignsGrid";

describe("MyDesignsGrid", () => {
  it("menampilkan pesan kosong jika belum ada desain tersimpan", () => {
    render(<MyDesignsGrid initialDesigns={[]} />);
    expect(screen.getByText(/Belum ada desain tersimpan/i)).toBeInTheDocument();
  });

  it("menampilkan daftar desain tersimpan dan tautan buka di editor", () => {
    render(
      <MyDesignsGrid
        initialDesigns={[
          {
            id: "d-123",
            title: "Kaos Acara Kampus",
            front_preview_url: null,
            back_preview_url: null,
            updated_at: "2026-12-30T10:00:00.000Z",
            product_name: "Kaos Cotton Combed 30s",
          },
        ]}
      />
    );

    expect(screen.getByText("Kaos Acara Kampus")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Buka di Editor/i })
    ).toHaveAttribute("href", "/editor?design=d-123");
  });
});
