import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { z } from "zod";
import type { EmailSender } from "./email/sender.js";
import { EnquiryProductNotFoundError, EnquiryService } from "./enquiries/service.js";
import { enquirySchema } from "./enquiries/schema.js";
import type { ProductService } from "./products/service.js";

const idSchema = z.coerce.number().int().positive();
const categorySchema = z.string().min(1);
const searchSchema = z.string().trim().max(200);

export async function buildApp(
  products: ProductService,
  emailSender: EmailSender,
  webBaseUrl = "http://localhost:5173",
  featuredProductIds: number[] = []
): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });
  await app.register(cors, { origin: true });
  await app.register(rateLimit, {
    global: false,
    errorResponseBuilder: () => ({
      error: { code: "RATE_LIMITED", message: "Too many enquiries. Please try again later." }
    })
  });
  const enquiries = new EnquiryService(products, emailSender, webBaseUrl);

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid request" } });
    }
    if (error instanceof Error && "statusCode" in error && error.statusCode === 400) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid request" } });
    }
    app.log.error(error);
    return reply.status(500).send({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
  });

  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send({ error: { code: "NOT_FOUND", message: "Resource not found" } })
  );
  app.get("/health", async () => ({ status: "ok" }));
  app.get("/api/products/featured", async () => products.featured(featuredProductIds));
  app.get("/api/categories", async () => products.categories());
  app.get<{ Params: { name: string } }>("/api/categories/:name/products", async (request, reply) => {
    const parsed = categorySchema.safeParse(request.params.name);
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid category" } });
    }
    const result = await products.byCategory(parsed.data);
    if (!result.topRated.length && !(await products.categories()).includes(parsed.data)) {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Category not found" } });
    }
    return result;
  });
  app.get<{ Querystring: { search?: string } }>("/api/products", async (request, reply) => {
    const parsed = searchSchema.safeParse(request.query.search ?? "");
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid search term" } });
    }
    return products.search(parsed.data);
  });
  app.get<{ Params: { id: string } }>("/api/products/:id", async (request, reply) => {
    const parsed = idSchema.safeParse(request.params.id);
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid product id" } });
    }
    const product = await products.get(parsed.data);
    if (!product) {
      return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Product not found" } });
    }
    return product;
  });
  app.post("/api/enquiries", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (request, reply) => {
    const parsed = enquirySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid enquiry details" } });
    }
    if (parsed.data.website?.trim()) {
      return reply.status(201).send({ status: "accepted" });
    }
    try {
      await enquiries.submit(parsed.data);
    } catch (error) {
      if (error instanceof EnquiryProductNotFoundError) {
        return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Product not found" } });
      }
      throw error;
    }
    return reply.status(201).send({ status: "sent" });
  });
  return app;
}
