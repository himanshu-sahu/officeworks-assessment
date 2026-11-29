import type { ProductSource } from "./source.js";
import type { Product } from "./types.js";

export class ProductService {
  private cache: { products: Product[]; expiresAt: number } | undefined;

  constructor(
    private readonly source: ProductSource,
    private readonly cacheTtlMs: number,
    private readonly now: () => number = Date.now
  ) {}

  async list(): Promise<Product[]> {
    if (this.cache && this.cache.expiresAt > this.now()) return this.cache.products;
    const products = await this.source.listProducts();
    this.cache = { products, expiresAt: this.now() + this.cacheTtlMs };
    return products;
  }

  async featured(ids: number[]): Promise<Product[]> {
    const products = await this.list();
    const selected = ids.length === 5
      ? ids.map((id) => products.find((product) => product.id === id))
      : [];
    if (selected.length === 5 && selected.every((product): product is Product => product !== undefined)) {
      return selected;
    }
    return [...products].sort((a, b) => b.rating.rate - a.rating.rate || b.rating.count - a.rating.count).slice(0, 5);
  }

  async categories(): Promise<string[]> {
    return [...new Set((await this.list()).map((product) => product.category))].sort();
  }

  async byCategory(category: string): Promise<{ topRated: Product[]; others: Product[] }> {
    const products = (await this.list()).filter((product) => product.category === category);
    const ranked = [...products].sort((a, b) => b.rating.rate - a.rating.rate || b.rating.count - a.rating.count);
    return { topRated: ranked.slice(0, 3), others: ranked.slice(3) };
  }

  async search(term: string): Promise<Product[]> {
    const normalized = term.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return (await this.list()).filter((product) =>
      [product.title, product.description, product.category]
        .some((value) => value.toLocaleLowerCase().includes(normalized))
    );
  }

  async get(id: number): Promise<Product | undefined> {
    const product = (await this.list()).find((item) => item.id === id);
    return product ?? this.source.getProduct(id);
  }
}
