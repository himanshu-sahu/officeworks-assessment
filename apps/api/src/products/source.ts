import type { Product } from "./types.js";

export interface ProductSource {
  listProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
}
