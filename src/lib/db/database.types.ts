import type {
  AIAnalysisRunRow,
  InquiryCategoryRow,
  InquiryRow,
  ProfileRow,
} from "@/types/database";
import type { InquiryPriority, InquiryStatus } from "@/lib/validations/inquiry";

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type InquiryInsert = {
  id?: string;
  customer_name: string;
  customer_email: string;
  company_name?: string | null;
  subject: string;
  body: string;
  status?: InquiryStatus;
  category_id?: string | null;
  priority?: InquiryPriority | null;
  ai_summary?: string | null;
  ai_suggested_reply?: string | null;
  assigned_to?: string | null;
  created_at?: string;
  updated_at?: string;
};

type InquiryUpdate = Partial<InquiryInsert>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          display_name?: string | null;
          role?: ProfileRow["role"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          role?: ProfileRow["role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      inquiry_categories: {
        Row: InquiryCategoryRow;
        Insert: Omit<InquiryCategoryRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<InquiryCategoryRow, "id" | "created_at">>;
        Relationships: [];
      };
      inquiries: {
        Row: InquiryRow;
        Insert: InquiryInsert;
        Update: InquiryUpdate;
        Relationships: [
          {
            foreignKeyName: "inquiries_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "inquiry_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inquiries_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_analysis_runs: {
        Row: AIAnalysisRunRow;
        Insert: Omit<AIAnalysisRunRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<AIAnalysisRunRow, "id" | "created_at" | "inquiry_id">>;
        Relationships: [
          {
            foreignKeyName: "ai_analysis_runs_inquiry_id_fkey";
            columns: ["inquiry_id"];
            isOneToOne: false;
            referencedRelation: "inquiries";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      apply_ai_analysis_success: {
        Args: {
          p_run_id: string;
          p_inquiry_id: string;
          p_raw_response: Json | null;
          p_parsed_result: Json;
          p_category_code: string;
          p_priority: string;
          p_summary: string;
          p_suggested_reply: string;
        };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export const INQUIRY_LIST_SELECT =
  "id, customer_name, customer_email, company_name, subject, body, status, category_id, priority, ai_summary, ai_suggested_reply, assigned_to, created_at, updated_at, inquiry_categories ( code, label )" as const;
