import { describe, expect, it, vi } from "vitest";
import { ProductService } from "./service.js";
import type { Product } from "./types.js";

const item = (id: number, category = "books", rate = id): Product => ({
  id, title: `Product ${id}`, price: id, description: "A test product", category,
  image: "https://example.com/image.jpg", rating: { rate, count: id }
});

describe("ProductService", () => {
  it("uses curated featured IDs only when all five resolve", async () => {
    const source = {
      listProducts: vi.fn().mockResolvedValue([1, 2, 3, 4, 5, 6].map((id) => item(id))),
      getProduct: vi.fn()
    };
    const service = new ProductService(source, 60_000);
    expect((await service.featured([5, 4, 3, 2, 1])).map((product) => product.id)).toEqual([5, 4, 3, 2, 1]);
    expect((await service.featured([1, 2, 3, 4, 99])).map((product) => product.id)).toEqual([6, 5, 4, 3, 2]);
  });

  it("sorts category results by rating and puts the top three first", async () => {
    const source = {
      listProducts: vi.fn().mockResolvedValue([1, 2, 3, 4].map((id) => item(id))),
      getProduct: vi.fn()
    };
    const service = new ProductService(source, 60_000);
    const result = await service.byCategory("books");
    expect(result.topRated.map((product) => product.id)).toEqual([4, 3, 2]);
    expect(result.others.map((product) => product.id)).toEqual([1]);
  });
});
