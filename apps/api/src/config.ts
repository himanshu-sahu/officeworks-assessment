import { z } from "zod";

const configSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3000),
  PRODUCT_SOURCE_URL: z.string().url().default("https://fakestoreapi.com"),
  PRODUCT_CACHE_TTL_MS: z.coerce.number().int().positive().default(60_000),
  FEATURED_PRODUCT_IDS: z.string().default(""),
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_SECURE: z.string().default("false"),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  SMTP_FROM: z.string().email().default("catalogue@example.local"),
  SALES_INBOX: z.string().email().default("sales@example.local")
});

export const config = configSchema.parse(process.env);
const configuredIds = config.FEATURED_PRODUCT_IDS.trim()
  ? config.FEATURED_PRODUCT_IDS.split(",").map((id) => Number(id.trim()))
  : [];
export const featuredProductIds = configuredIds.length === 5 &&
  configuredIds.every((id) => Number.isInteger(id) && id > 0) &&
  new Set(configuredIds).size === configuredIds.length
  ? configuredIds
  : [];
