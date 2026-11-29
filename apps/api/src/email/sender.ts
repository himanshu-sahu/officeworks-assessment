export interface EnquiryEmail {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  productTitle: string;
  productUrl: string;
}

export interface EmailSender {
  sendEnquiry(enquiry: EnquiryEmail): Promise<void>;
}
