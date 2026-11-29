import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
  productId: z.number().int().positive(),
  website: z.string().max(500).optional()
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
