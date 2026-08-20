import type { Inquiry, InquiryStatus } from "@/types/inquiry";

export type InquiryListFilter = {
  status?: InquiryStatus;
  query?: string;
};

export type InquiryRepository = {
  list: (filter?: InquiryListFilter) => Promise<Inquiry[]>;
  getById: (id: string) => Promise<Inquiry | null>;
  updateStatus: (id: string, status: InquiryStatus) => Promise<Inquiry>;
};
