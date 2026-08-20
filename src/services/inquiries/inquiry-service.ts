import "server-only";

import { requireUser } from "@/services/auth/session";
import { createInquiryRepository } from "@/services/inquiries/supabase-inquiry-repository";
import type { InquiryListFilter } from "@/services/inquiries/repository";
import type { InquiryStatus } from "@/types/inquiry";

export async function listInquiries(filter?: InquiryListFilter) {
  const { supabase } = await requireUser();
  return createInquiryRepository(supabase).list(filter);
}

export async function getInquiryById(id: string) {
  const { supabase } = await requireUser();
  return createInquiryRepository(supabase).getById(id);
}

export async function updateInquiryStatus(id: string, status: InquiryStatus) {
  const { supabase } = await requireUser();
  return createInquiryRepository(supabase).updateStatus(id, status);
}
