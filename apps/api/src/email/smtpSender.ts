import nodemailer from "nodemailer";
import { config } from "../config.js";
import type { EmailSender, EnquiryEmail } from "./sender.js";

export class SmtpEmailSender implements EmailSender {
  private readonly transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_SECURE === "true",
    ...(config.SMTP_USER ? { auth: { user: config.SMTP_USER, pass: config.SMTP_PASS } } : {})
  });

  async sendEnquiry(enquiry: EnquiryEmail): Promise<void> {
    await this.transporter.sendMail({
      from: config.SMTP_FROM,
      to: config.SALES_INBOX,
      replyTo: enquiry.email,
      subject: `Product enquiry: ${enquiry.productTitle}`,
      text: [
        `Name: ${enquiry.name}`,
        `Email: ${enquiry.email}`,
        `Phone: ${enquiry.phone || "Not provided"}`,
        `Product: ${enquiry.productTitle}`,
        `Product link: ${enquiry.productUrl}`,
        "",
        enquiry.message || "No additional message"
      ].join("\n")
    });
  }
}
