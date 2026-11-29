import type { EmailSender } from "../email/sender.js";
import type { ProductService } from "../products/service.js";
import type { EnquiryInput } from "./schema.js";

export class EnquiryService {
  constructor(
    private readonly products: ProductService,
    private readonly emailSender: EmailSender,
    private readonly webBaseUrl: string
  ) {}

  async submit(input: EnquiryInput): Promise<void> {
    const product = await this.products.get(input.productId);
    if (!product) throw new EnquiryProductNotFoundError();
    await this.emailSender.sendEnquiry({
      name: input.name,
      email: input.email,
      phone: input.phone,
      message: input.message,
      productTitle: product.title,
      productUrl: `${this.webBaseUrl}/products/${product.id}`
    });
  }
}

export class EnquiryProductNotFoundError extends Error {}
