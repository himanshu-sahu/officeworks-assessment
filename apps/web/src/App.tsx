import { useEffect, useState } from "react";
import { Link, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import { api } from "./api/client";
import { EnquiryForm } from "./components/EnquiryForm";
import { ProductGrid } from "./components/ProductGrid";
import { SearchBar } from "./components/SearchBar";

function useLoad<T>(loader: () => Promise<T>, dependencies: unknown[] = []) {
  const [value, setValue] = useState<T>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setError("");
    loader().then((result) => { if (active) setValue(result); }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "Unable to load products");
    });
    return () => { active = false; };
  // Loader identity is intentionally controlled by the supplied dependencies.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  return { value, error };
}

function HomePage() {
  const { value: products, error } = useLoad(api.featured);
  return <><section className="hero"><span className="eyebrow">The Officeworks catalogue</span><h1>Good ideas start<br />with the right tools.</h1><p>Explore products for work, learning and everything in between.</p><SearchBar /></section>
    <section className="content-section"><div className="section-heading"><div><span className="eyebrow">Hand-picked for you</span><h2>Featured products</h2></div></div>{error ? <p role="alert">{error}</p> : products ? <ProductGrid products={products} /> : <p>Loading products…</p>}</section></>;
}

function CategoryPage() {
  const { name = "" } = useParams();
  const { value, error } = useLoad(() => api.category(name), [name]);
  return <section className="content-section"><span className="eyebrow">Browse category</span><h1 className="page-title">{name}</h1>
    {error ? <p role="alert">{error}</p> : value ? <><h2>Top rated</h2><ProductGrid products={value.topRated} /><h2 className="subheading">More in {name}</h2><ProductGrid products={value.others} /></> : <p>Loading products…</p>}</section>;
}

function SearchPage() {
  const [params] = useSearchParams();
  const term = params.get("q") ?? "";
  const { value, error } = useLoad(() => api.search(term), [term]);
  return <section className="content-section"><span className="eyebrow">Search results</span><h1 className="page-title">Results for “{term}”</h1>
    {error ? <p role="alert">{error}</p> : value ? <ProductGrid products={value} /> : <p>Searching…</p>}</section>;
}

function ProductPage() {
  const { id = "" } = useParams();
  const { value: product, error } = useLoad(() => api.product(id), [id]);
  if (error) return <section className="content-section"><p role="alert">{error}</p><Link to="/">Back to catalogue</Link></section>;
  if (!product) return <section className="content-section"><p>Loading product…</p></section>;
  return <section className="product-detail"><Link to="/" className="back-link">← Back to catalogue</Link><div className="detail-layout"><div className="detail-image"><img src={product.image} alt={product.title} /></div><div className="detail-copy"><span className="eyebrow">{product.category}</span><h1>{product.title}</h1><p className="rating">★ {product.rating.rate.toFixed(1)} <span>({product.rating.count} reviews)</span></p><p className="detail-price">${product.price.toFixed(2)}</p><p className="description">{product.description}</p><EnquiryForm productId={product.id} /></div></div></section>;
}

function AppLayout() {
  const { value: categories } = useLoad(api.categories);
  return <div className="site-shell"><header className="site-header"><Link to="/" className="brand"><span className="brand-mark">o</span><span>officeworks<span className="brand-dot">.</span></span></Link><nav aria-label="Product categories">{(categories ?? []).map((category) => <Link key={category} to={`/categories/${encodeURIComponent(category)}`}>{category}</Link>)}</nav><Link className="header-link" to="/">Catalogue <span>↗</span></Link></header><main><Routes><Route path="/" element={<HomePage />} /><Route path="/categories/:name" element={<CategoryPage />} /><Route path="/search" element={<SearchPage />} /><Route path="/products/:id" element={<ProductPage />} /><Route path="*" element={<section className="content-section"><h1>Page not found</h1><Link to="/">Back to catalogue</Link></section>} /></Routes></main><footer><span>officeworks<span className="brand-dot">.</span></span><span>Find the right things to make great things happen.</span></footer></div>;
}

export default AppLayout;
