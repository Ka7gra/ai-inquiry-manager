import "server-only";

import OpenAI, {
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  RateLimitError,
} from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import {
  AI_CONFIG,
  getConfiguredAnalysisModel,
  isOpenAIConfigured,
} from "@/lib/ai/config";
import { logOpenAIFailure } from "@/lib/ai/diagnostics";
import {
  AnalysisModelError,
  type InquiryAnalysisModel,
} from "@/lib/ai/model";
import { createAIAnalysisSchema } from "@/lib/validations/ai-analysis";

function mapOpenAIError(error: unknown): AnalysisModelError {
  if (error instanceof AnalysisModelError) {
    return error;
  }

  if (
    error instanceof APIConnectionTimeoutError ||
    (error instanceof Error && error.name === "AbortError")
  ) {
    return new AnalysisModelError("TIMEOUT", "The model request timed out.");
  }

  if (error instanceof APIError && error.code === "insufficient_quota") {
    return new AnalysisModelError(
      "QUOTA",
      "The model provider rejected the request because the account quota was exceeded.",
    );
  }

  if (error instanceof RateLimitError) {
    return new AnalysisModelError("RATE_LIMIT", "The model rate limit was reached.");
  }

  if (error instanceof AuthenticationError) {
    return new AnalysisModelError(
      "CONFIGURATION_ERROR",
      "The model provider rejected the server configuration.",
    );
  }

  if (error instanceof Error && error.name === "LengthFinishReasonError") {
    return new AnalysisModelError(
      "MODEL_ERROR",
      "The model output was truncated before it could be validated.",
    );
  }

  if (error instanceof APIError && error.status === 429) {
    return new AnalysisModelError("RATE_LIMIT", "The model rate limit was reached.");
  }

  return new AnalysisModelError("MODEL_ERROR", "The model request failed.");
}

export function createOpenAIInquiryModel(): InquiryAnalysisModel {
  return {
    async complete({ system, user }) {
      if (!isOpenAIConfigured()) {
        throw new AnalysisModelError(
          "CONFIGURATION_ERROR",
          "OpenAI is not configured on the server.",
        );
      }

      const apiKey = process.env.OPENAI_API_KEY?.trim();

      if (!apiKey) {
        throw new AnalysisModelError(
          "CONFIGURATION_ERROR",
          "OpenAI is not configured on the server.",
        );
      }

      const model = getConfiguredAnalysisModel();
      const client = new OpenAI({
        apiKey,
        timeout: AI_CONFIG.timeoutMs,
        maxRetries: 0,
      });

      try {
        const completion = await client.chat.completions.parse({
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          response_format: zodResponseFormat(
            createAIAnalysisSchema(),
            "inquiry_analysis",
          ),
          max_tokens: AI_CONFIG.maxOutputTokens,
        });

        const message = completion.choices[0]?.message;

        if (message?.refusal) {
          throw new AnalysisModelError(
            "MODEL_ERROR",
            "The model refused to produce structured analysis.",
          );
        }

        if (message?.parsed == null) {
          throw new AnalysisModelError(
            "INVALID_JSON",
            "The model did not return structured output.",
          );
        }

        return {
          output: message.parsed,
          audit: {
            responseId: completion.id,
            model: completion.model,
            finishReason: completion.choices[0]?.finish_reason ?? null,
          },
        };
      } catch (error) {
        logOpenAIFailure("openai.chat.completions.parse", error);
        throw mapOpenAIError(error);
      }
    },
  };
}
