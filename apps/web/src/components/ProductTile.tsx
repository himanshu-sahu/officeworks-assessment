import { Link } from "react-router-dom";
import type { Product } from "../types";

export function ProductTile({ product }: { product: Product }) {
  return (
    <Link className="product-card" to={`/products/${product.id}`}>
      <div className="product-image"><img src={product.image} alt={product.title} loading="lazy" /></div>
      <div className="product-card-copy">
        <span className="eyebrow">{product.category}</span>
        <h2>{product.title}</h2>
        <div className="product-meta"><strong>${product.price.toFixed(2)}</strong><span>★ {product.rating.rate.toFixed(1)}</span></div>
      </div>
    </Link>
  );
}
