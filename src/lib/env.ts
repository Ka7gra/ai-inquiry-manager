import "server-only";

import { z } from "zod";
import { AI_LIMITS } from "@/lib/ai/limits";

const openAIEnvSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().min(1).default(AI_LIMITS.defaultModel),
});

export type OpenAIEnv = z.infer<typeof openAIEnvSchema>;

export { getSupabasePublicEnv, isSupabaseConfigured } from "@/lib/db/public-env";

export function getOpenAIEnv(): OpenAIEnv {
  const parsed = openAIEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid OpenAI environment variables. ${details}`);
  }

  return parsed.data;
}
