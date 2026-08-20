import { ZodError } from "zod";
import { parseAIAnalysisOutput } from "../../lib/ai/parse.ts";
import { buildAnalyzeInquiryPrompt } from "../../lib/ai/prompt.ts";
import {
  AnalysisModelError,
  type InquiryAnalysisModel,
  type InquiryAnalysisModelResult,
} from "../../lib/ai/model.ts";
import { analyzeInquiryContentSchema } from "../../lib/validations/ai-request.ts";
import type { AIAnalysis } from "../../lib/validations/ai-analysis.ts";
import type { AIAnalysisError } from "../../types/ai.ts";
import type { Result } from "../../types/result.ts";

export type AnalyzeInquirySuccess = {
  analysis: AIAnalysis;
  audit: InquiryAnalysisModelResult["audit"];
};

export type AnalyzeInquiryResult = Result<AnalyzeInquirySuccess, AIAnalysisError>;

function inputIssues(error: ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "root";
    return `${path}: ${issue.message}`;
  });
}

export async function runInquiryAnalysis(
  input: unknown,
  model: InquiryAnalysisModel,
): Promise<AnalyzeInquiryResult> {
  const parsedInput = analyzeInquiryContentSchema.safeParse(input);

  if (!parsedInput.success) {
    return {
      ok: false,
      error: {
        code: "INVALID_INPUT",
        message: "Inquiry content is empty or exceeds the analysis size limit.",
        issues: inputIssues(parsedInput.error),
      },
    };
  }

  const prompt = buildAnalyzeInquiryPrompt({
    subject: parsedInput.data.subject,
    body: parsedInput.data.body,
    companyName: parsedInput.data.companyName,
  });

  try {
    const completion = await model.complete({
      system: prompt.system,
      user: prompt.user,
    });

    const parsedOutput = parseAIAnalysisOutput(completion.output);

    if (!parsedOutput.ok) {
      return parsedOutput;
    }

    return {
      ok: true,
      data: {
        analysis: parsedOutput.data,
        audit: completion.audit,
      },
    };
  } catch (error) {
    if (error instanceof AnalysisModelError) {
      return {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
        },
      };
    }

    return {
      ok: false,
      error: {
        code: "MODEL_ERROR",
        message: "The model request failed.",
      },
    };
  }
}
