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

const secondProduct: Product = {
  id: 2,
  title: "Office chair",
  price: 99,
  description: "Supportive seating",
  category: "home",
  image: "https://example.com/chair.png",
  rating: { rate: 3.8, count: 4 }
};

describe("API routes", () => {
  const apps: Awaited<ReturnType<typeof buildApp>>[] = [];
  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
  });

  async function createApp() {
    const source: ProductSource = {
      listProducts: vi.fn().mockResolvedValue([product, secondProduct]),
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
    expect(response.json()).toEqual([product, secondProduct]);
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

  it("returns only products whose text matches a search", async () => {
    const { app } = await createApp();
    const response = await app.inject({ method: "GET", url: "/api/products?search=lamp" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([product]);
  });

  it("returns ranked category products and sends a valid enquiry to the email sender", async () => {
    const { app, emailSender } = await createApp();
    const categoryResponse = await app.inject({ method: "GET", url: "/api/categories/home/products" });
    expect(categoryResponse.statusCode).toBe(200);
    expect(categoryResponse.json()).toEqual({ topRated: [product, secondProduct], others: [] });

    const enquiryResponse = await app.inject({
      method: "POST",
      url: "/api/enquiries",
      payload: { name: "Ada Lovelace", email: "ada@example.com", phone: "0400 000 000", message: "Please call me.", productId: 1 }
    });
    expect(enquiryResponse.statusCode).toBe(201);
    expect(enquiryResponse.json()).toEqual({ status: "sent" });
    expect(emailSender.sendEnquiry).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: "0400 000 000",
      message: "Please call me.",
      productTitle: "Desk lamp",
      productUrl: "http://localhost:5173/products/1"
    });
  });
});
