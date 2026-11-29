import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProductTile } from "./ProductTile";

describe("ProductTile", () => {
  it("links a product card to its product detail route", () => {
    render(
      <MemoryRouter>
        <ProductTile product={{
          id: 8,
          title: "Desk lamp",
          price: 24.5,
          description: "A useful lamp",
          category: "home",
          image: "https://example.com/lamp.png",
          rating: { rate: 4.2, count: 12 }
        }} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: /desk lamp/i }).getAttribute("href")).toBe("/products/8");
  });
});
