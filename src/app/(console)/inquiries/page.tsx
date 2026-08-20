import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InquiryTable } from "@/features/inquiries/inquiry-table";
import { listInquiries } from "@/services/inquiries/inquiry-service";

export const metadata: Metadata = {
  title: "問い合わせ",
};

export default async function InquiriesPage() {
  const inquiries = await listInquiries();

  if (inquiries.length === 0) {
    return (
      <Card className="px-5">
        <EmptyState
          title="問い合わせはまだありません"
          description="受付データが登録されると、顧客・件名・ステータスが一覧に表示されます。デモ環境では seed データを投入してください。"
        />
      </Card>
    );
  }

  return <InquiryTable inquiries={inquiries} />;
}
