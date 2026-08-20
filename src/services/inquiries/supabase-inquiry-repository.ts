import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { INQUIRY_LIST_SELECT, type Database } from "@/lib/db/database.types";
import { mapInquiryRow } from "@/services/inquiries/map-inquiry";
import type {
  InquiryListFilter,
  InquiryRepository,
} from "@/services/inquiries/repository";
import type { Inquiry, InquiryStatus } from "@/types/inquiry";

export class InquiryNotFoundError extends Error {
  constructor() {
    super("Inquiry not found.");
    this.name = "InquiryNotFoundError";
  }
}

export class InquiryQueryError extends Error {
  constructor(message = "Failed to load inquiries.") {
    super(message);
    this.name = "InquiryQueryError";
  }
}

export function createInquiryRepository(
  client: SupabaseClient<Database>,
): InquiryRepository {
  return {
    async list(filter?: InquiryListFilter): Promise<Inquiry[]> {
      let query = client
        .from("inquiries")
        .select(INQUIRY_LIST_SELECT)
        .order("created_at", { ascending: false });

      if (filter?.status) {
        query = query.eq("status", filter.status);
      }

      const { data, error } = await query;

      if (error) {
        throw new InquiryQueryError();
      }

      try {
        return (data ?? []).map((row) => mapInquiryRow(row));
      } catch {
        throw new InquiryQueryError();
      }
    },

    async getById(id: string): Promise<Inquiry | null> {
      const { data, error } = await client
        .from("inquiries")
        .select(INQUIRY_LIST_SELECT)
        .eq("id", id)
        .maybeSingle();

      if (error) {
        throw new InquiryQueryError();
      }

      if (!data) {
        return null;
      }

      try {
        return mapInquiryRow(data);
      } catch {
        throw new InquiryQueryError();
      }
    },

    async updateStatus(id: string, status: InquiryStatus): Promise<Inquiry> {
      const { data, error } = await client
        .from("inquiries")
        .update({ status })
        .eq("id", id)
        .select(INQUIRY_LIST_SELECT)
        .maybeSingle();

      if (error) {
        throw new InquiryQueryError("Failed to update inquiry status.");
      }

      if (!data) {
        throw new InquiryNotFoundError();
      }

      try {
        return mapInquiryRow(data);
      } catch {
        throw new InquiryQueryError("Failed to update inquiry status.");
      }
    },
  };
}
