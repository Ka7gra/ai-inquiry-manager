import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { AI_CONFIG } from "@/lib/ai/config";
import { AI_PROMPT_VERSION } from "@/types/ai";
import type { Database } from "@/lib/db/database.types";
import type { AIAnalysis } from "@/lib/validations/ai-analysis";
import type { AIAnalysisRunStatus } from "@/types/database";

type AppSupabaseClient = SupabaseClient<Database>;

export class AnalysisInProgressError extends Error {
  constructor() {
    super("Analysis is already in progress.");
    this.name = "AnalysisInProgressError";
  }
}

export type AiRunAudit = {
  responseId?: string;
  model?: string;
  finishReason?: string | null;
};

export function sanitizeAiAudit(audit?: AiRunAudit | null) {
  if (!audit) {
    return null;
  }

  return {
    responseId: audit.responseId ?? null,
    model: audit.model ?? null,
    finishReason: audit.finishReason ?? null,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

async function findPendingAnalysisRun(
  supabase: AppSupabaseClient,
  inquiryId: string,
) {
  const { data, error } = await supabase
    .from("ai_analysis_runs")
    .select("id, created_at")
    .eq("inquiry_id", inquiryId)
    .eq("status", "PENDING")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function claimPendingAnalysisRun(
  supabase: AppSupabaseClient,
  input: {
    inquiryId: string;
    userId: string;
    model: string;
  },
): Promise<string> {
  const pending = await findPendingAnalysisRun(supabase, input.inquiryId);

  if (pending) {
    const ageMs = Date.now() - new Date(pending.created_at).getTime();

    if (ageMs < AI_CONFIG.pendingWindowMs) {
      throw new AnalysisInProgressError();
    }

    await markAnalysisRunFailure(supabase, {
      runId: pending.id,
      status: "FAILED",
      errorCode: "TIMEOUT",
    });
  }

  try {
    return await insertPendingAnalysisRun(supabase, input);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AnalysisInProgressError();
    }

    throw error;
  }
}

async function insertPendingAnalysisRun(
  supabase: AppSupabaseClient,
  input: {
    inquiryId: string;
    userId: string;
    model: string;
  },
): Promise<string> {
  const { data, error } = await supabase
    .from("ai_analysis_runs")
    .insert({
      inquiry_id: input.inquiryId,
      model: input.model,
      prompt_version: AI_PROMPT_VERSION,
      status: "PENDING",
      created_by: input.userId,
      raw_response: null,
      parsed_result: null,
      error_message: null,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw error ?? new Error("Failed to insert analysis run.");
  }

  return data.id;
}

export async function markAnalysisRunFailure(
  supabase: AppSupabaseClient,
  input: {
    runId: string;
    status: Extract<AIAnalysisRunStatus, "FAILED" | "INVALID">;
    errorCode: string;
    audit?: AiRunAudit | null;
  },
): Promise<void> {
  const { error } = await supabase
    .from("ai_analysis_runs")
    .update({
      status: input.status,
      error_message: input.errorCode,
      raw_response: sanitizeAiAudit(input.audit),
    })
    .eq("id", input.runId);

  if (error) {
    throw error;
  }
}

export async function applyAnalysisSuccess(
  supabase: AppSupabaseClient,
  input: {
    runId: string;
    inquiryId: string;
    analysis: AIAnalysis;
    audit?: AiRunAudit | null;
  },
): Promise<void> {
  const { error } = await supabase.rpc("apply_ai_analysis_success", {
    p_run_id: input.runId,
    p_inquiry_id: input.inquiryId,
    p_raw_response: sanitizeAiAudit(input.audit),
    p_parsed_result: {
      summary: input.analysis.summary,
      category: input.analysis.category,
      priority: input.analysis.priority,
      suggestedReply: input.analysis.suggestedReply,
    },
    p_category_code: input.analysis.category,
    p_priority: input.analysis.priority,
    p_summary: input.analysis.summary,
    p_suggested_reply: input.analysis.suggestedReply,
  });

  if (error) {
    throw error;
  }
}
