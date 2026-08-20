import "server-only";

import { AI_PROMPT_VERSION, type AnalyzeInquiryInput } from "@/types/ai";

export type InquiryAnalysisPrompt = {
  version: typeof AI_PROMPT_VERSION;
  system: string;
  user: string;
};

export function buildAnalyzeInquiryPrompt(
  input: AnalyzeInquiryInput,
): InquiryAnalysisPrompt {
  const allowedCategories = input.allowedCategories?.join(", ") ?? "SALES, SUPPORT, BILLING, PARTNERSHIP, OTHER";

  const system = [
    "You are an assistant that classifies inbound business inquiries for a Japanese company.",
    "Return a JSON object only. Do not wrap the JSON in markdown.",
    "Do not invent facts that are not present in the inquiry.",
    "Write summary and suggestedReply in Japanese.",
    "suggestedReply should be polite, concise, and ready for a human agent to edit.",
    `category must be one of: ${allowedCategories}.`,
    "priority must be one of: LOW, MEDIUM, HIGH, URGENT.",
    "Use URGENT only for legal risk, outage, payment failure, or explicit deadline pressure.",
  ].join(" ");

  const userLines = [
    `件名: ${input.subject}`,
    `本文: ${input.body}`,
  ];

  if (input.customerName) {
    userLines.unshift(`顧客名: ${input.customerName}`);
  }

  if (input.companyName) {
    userLines.unshift(`会社名: ${input.companyName}`);
  }

  return {
    version: AI_PROMPT_VERSION,
    system,
    user: userLines.join("\n"),
  };
}
