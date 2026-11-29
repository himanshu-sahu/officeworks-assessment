import { buildApp } from "./app.js";
import { config, featuredProductIds } from "./config.js";
import { SmtpEmailSender } from "./email/smtpSender.js";
import { FakeStoreProductSource } from "./products/sources/fakeStore.js";
import { ProductService } from "./products/service.js";

const source = new FakeStoreProductSource(config.PRODUCT_SOURCE_URL);
const products = new ProductService(source, config.PRODUCT_CACHE_TTL_MS);
const app = await buildApp(products, new SmtpEmailSender(), "http://localhost:5173", featuredProductIds);

try {
  await app.listen({ port: config.API_PORT, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
}
