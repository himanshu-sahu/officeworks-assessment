import type { Product } from "../types";
import { ProductTile } from "./ProductTile";

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <p className="empty-state">No products found. Try another search.</p>;
  return <div className="product-grid">{products.map((product) => <ProductTile key={product.id} product={product} />)}</div>;
}
