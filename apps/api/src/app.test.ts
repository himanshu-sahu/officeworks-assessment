import { afterEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "./app.js";
import type { EmailSender } from "./email/sender.js";
import type { ProductSource } from "./products/source.js";
import { ProductService } from "./products/service.js";
import type { Product } from "./products/types.js";

const product: Product = {
  id: 1,
  title: "Desk lamp",
  price: 24.5,
  description: "A useful lamp",
  category: "home",
  image: "https://example.com/lamp.png",
  rating: { rate: 4.2, count: 12 }
};

describe("API routes", () => {
  const apps: Awaited<ReturnType<typeof buildApp>>[] = [];
  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
  });

  async function createApp() {
    const source: ProductSource = {
      listProducts: vi.fn().mockResolvedValue([product]),
      getProduct: vi.fn().mockResolvedValue(undefined)
    };
    const emailSender: EmailSender = { sendEnquiry: vi.fn().mockResolvedValue(undefined) };
    const app = await buildApp(new ProductService(source, 60_000), emailSender, "http://localhost:5173");
    apps.push(app);
    return { app, emailSender };
  }

  it("returns featured products from the product service", async () => {
    const { app } = await createApp();
    const response = await app.inject({ method: "GET", url: "/api/products/featured" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([product]);
  });

  it("validates enquiry fields at the API boundary", async () => {
    const { app, emailSender } = await createApp();
    const response = await app.inject({
      method: "POST",
      url: "/api/enquiries",
      payload: { name: "", email: "not-an-email", productId: 1 }
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("VALIDATION_ERROR");
    expect(emailSender.sendEnquiry).not.toHaveBeenCalled();
  });
});
