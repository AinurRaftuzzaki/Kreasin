import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Home page", () => {
  it("menampilkan judul Kreasin", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { name: "Kreasin" })
    ).toBeInTheDocument();
  });
});
