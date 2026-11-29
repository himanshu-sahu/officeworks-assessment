import type { ProductSource } from "../source.js";
import type { Product } from "../types.js";

const productSchema = (value: unknown): Product => {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    !("title" in value) ||
    !("price" in value) ||
    !("description" in value) ||
    !("category" in value) ||
    !("image" in value) ||
    !("rating" in value)
  ) {
    throw new Error("Product source returned an invalid product");
  }
  const record = value as Record<string, unknown>;
  const rating = record.rating as Record<string, unknown> | null;
  if (
    typeof record.id !== "number" ||
    typeof record.title !== "string" ||
    typeof record.price !== "number" ||
    typeof record.description !== "string" ||
    typeof record.category !== "string" ||
    typeof record.image !== "string" ||
    rating === null ||
    typeof rating !== "object" ||
    typeof rating.rate !== "number" ||
    typeof rating.count !== "number"
  ) {
    throw new Error("Product source returned an invalid product");
  }
  return {
    id: record.id,
    title: record.title,
    price: record.price,
    description: record.description,
    category: record.category,
    image: record.image,
    rating: { rate: rating.rate, count: rating.count }
  };
};

export class FakeStoreProductSource implements ProductSource {
  constructor(
    private readonly baseUrl: string,
    private readonly fetcher: typeof fetch = fetch
  ) {}

  async listProducts(): Promise<Product[]> {
    const response = await this.fetcher(`${this.baseUrl}/products`);
    if (!response.ok) throw new Error(`Product source request failed (${response.status})`);
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("Product source returned an invalid product list");
    return data.map(productSchema);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const response = await this.fetcher(`${this.baseUrl}/products/${id}`);
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`Product source request failed (${response.status})`);
    return productSchema(await response.json());
  }
}
