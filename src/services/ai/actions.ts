"use server";

import { revalidatePath } from "next/cache";
import { getConfiguredAnalysisModel } from "@/lib/ai/config";
import { logAiDiagnostic } from "@/lib/ai/diagnostics";
import { analyzeInquiryActionSchema } from "@/lib/validations/ai-request";
import { requireUser } from "@/services/auth/session";
import { analyzeInquiry } from "@/services/ai/analyze-inquiry";
import {
  AnalysisInProgressError,
  applyAnalysisSuccess,
  claimPendingAnalysisRun,
  markAnalysisRunFailure,
} from "@/services/ai/persist-analysis";
import { createInquiryRepository } from "@/services/inquiries/supabase-inquiry-repository";
import {
  AI_IN_PROGRESS_MESSAGE,
  AI_USER_ERROR_MESSAGE,
} from "@/types/ai";

export type AnalyzeInquiryState = {
  error: string | null;
  success: string | null;
};

function failureStatus(code: string): "FAILED" | "INVALID" {
  return code === "VALIDATION_FAILED" || code === "INVALID_JSON"
    ? "INVALID"
    : "FAILED";
}

export async function analyzeInquiryAction(
  _prevState: AnalyzeInquiryState,
  formData: FormData,
): Promise<AnalyzeInquiryState> {
  const parsed = analyzeInquiryActionSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
  });

  if (!parsed.success) {
    return {
      error: AI_USER_ERROR_MESSAGE,
      success: null,
    };
  }

  let runId: string | null = null;

  try {
    const { user, supabase } = await requireUser();
    const inquiry = await createInquiryRepository(supabase).getById(
      parsed.data.inquiryId,
    );

    if (!inquiry) {
      return {
        error: AI_USER_ERROR_MESSAGE,
        success: null,
      };
    }

    try {
      runId = await claimPendingAnalysisRun(supabase, {
        inquiryId: inquiry.id,
        userId: user.id,
        model: getConfiguredAnalysisModel(),
      });
    } catch (error) {
      if (error instanceof AnalysisInProgressError) {
        return {
          error: AI_IN_PROGRESS_MESSAGE,
          success: null,
        };
      }

      throw error;
    }

    const result = await analyzeInquiry({
      subject: inquiry.subject,
      body: inquiry.body,
      companyName: inquiry.companyName,
    });

    if (!result.ok) {
      logAiDiagnostic({
        stage: "analyze-inquiry-action",
        code: result.error.code,
      });
      await markAnalysisRunFailure(supabase, {
        runId,
        status: failureStatus(result.error.code),
        errorCode: result.error.code,
      });

      return {
        error: AI_USER_ERROR_MESSAGE,
        success: null,
      };
    }

    try {
      await applyAnalysisSuccess(supabase, {
        runId,
        inquiryId: inquiry.id,
        analysis: result.data.analysis,
        audit: result.data.audit,
      });
    } catch {
      await markAnalysisRunFailure(supabase, {
        runId,
        status: "FAILED",
        errorCode: "DATABASE_ERROR",
      });

      return {
        error: AI_USER_ERROR_MESSAGE,
        success: null,
      };
    }

    revalidatePath("/dashboard");
    revalidatePath("/inquiries");
    revalidatePath(`/inquiries/${inquiry.id}`);

    return {
      error: null,
      success: "AI分析が完了しました。",
    };
  } catch (error) {
    if (error instanceof AnalysisInProgressError) {
      return {
        error: AI_IN_PROGRESS_MESSAGE,
        success: null,
      };
    }

    if (runId) {
      try {
        const { supabase } = await requireUser();
        await markAnalysisRunFailure(supabase, {
          runId,
          status: "FAILED",
          errorCode: "DATABASE_ERROR",
        });
      } catch {
        // Keep the user-facing error generic if cleanup also fails.
      }
    }

    return {
      error: AI_USER_ERROR_MESSAGE,
      success: null,
    };
  }
}
