import type { Product } from "../types";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers }
  });
  if (!response.ok) {
    const result = await response.json().catch(() => undefined) as { error?: { message?: string } } | undefined;
    throw new Error(result?.error?.message ?? "The request could not be completed");
  }
  return response.json() as Promise<T>;
}

export const api = {
  featured: () => request<Product[]>("/api/products/featured"),
  categories: () => request<string[]>("/api/categories"),
  category: (name: string) => request<{ topRated: Product[]; others: Product[] }>(`/api/categories/${encodeURIComponent(name)}/products`),
  search: (term: string) => request<Product[]>(`/api/products?search=${encodeURIComponent(term)}`),
  product: (id: string) => request<Product>(`/api/products/${encodeURIComponent(id)}`),
  enquire: (input: { name: string; email: string; phone?: string; message?: string; productId: number; website: string }) =>
    request<{ status: string }>("/api/enquiries", { method: "POST", body: JSON.stringify(input) })
};
