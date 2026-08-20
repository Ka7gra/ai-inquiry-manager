"use server";

import { revalidatePath } from "next/cache";
import { inquiryStatusUpdateSchema } from "@/lib/validations/inquiry";
import { InquiryNotFoundError } from "@/services/inquiries/supabase-inquiry-repository";
import { updateInquiryStatus } from "@/services/inquiries/inquiry-service";

export type StatusUpdateState = {
  error: string | null;
  success: string | null;
};

export async function updateInquiryStatusAction(
  _prevState: StatusUpdateState,
  formData: FormData,
): Promise<StatusUpdateState> {
  const parsed = inquiryStatusUpdateSchema.safeParse({
    inquiryId: formData.get("inquiryId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      error: "ステータスの値が正しくありません。",
      success: null,
    };
  }

  try {
    await updateInquiryStatus(parsed.data.inquiryId, parsed.data.status);
  } catch (error) {
    if (error instanceof InquiryNotFoundError) {
      return {
        error: "問い合わせが見つからないか、更新する権限がありません。",
        success: null,
      };
    }

    return {
      error: "ステータスを更新できませんでした。時間をおいて再度お試しください。",
      success: null,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/inquiries");
  revalidatePath(`/inquiries/${parsed.data.inquiryId}`);

  return {
    error: null,
    success: "ステータスを更新しました。",
  };
}
