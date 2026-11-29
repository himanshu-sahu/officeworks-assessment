import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import { EnquiryForm } from "./EnquiryForm";

vi.mock("../api/client", () => ({
  api: { enquire: vi.fn() }
}));

describe("EnquiryForm", () => {
  it("opens on request, submits the enquiry, and shows a thank-you message", async () => {
    const user = userEvent.setup();
    vi.mocked(api.enquire).mockResolvedValue({ status: "sent" });
    render(<EnquiryForm productId={8} />);

    await user.click(screen.getByRole("button", { name: "Enquire" }));
    await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send enquiry" }));

    expect(api.enquire).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: "",
      message: "",
      website: "",
      productId: 8
    });
    expect((await screen.findByRole("status")).textContent).toContain("Thank you");
  });
});
