import { useState, type FormEvent } from "react";
import { api } from "../api/client";

export function EnquiryForm({ productId }: { productId: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    try {
      await api.enquire({
        name: String(data.get("name")),
        email: String(data.get("email")),
        phone: String(data.get("phone") || ""),
        message: String(data.get("message") || ""),
        website: String(data.get("website") || ""),
        productId
      });
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to send enquiry");
    }
  }
  if (submitted) return <p className="success-message" role="status">Thank you. Your enquiry has been sent.</p>;
  if (!isOpen) return <button type="button" onClick={() => setIsOpen(true)}>Enquire</button>;
  return (
    <form className="enquiry-form" onSubmit={submit}>
      <h2>Enquire about this product</h2>
      <label>Name<input name="name" required maxLength={100} /></label>
      <label>Email<input name="email" type="email" required maxLength={254} /></label>
      <label>Phone (optional)<input name="phone" type="tel" maxLength={40} /></label>
      <label>Message (optional)<textarea name="message" rows={3} maxLength={2000} /></label>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit">Send enquiry</button>
    </form>
  );
}
