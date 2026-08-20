import { Skeleton } from "@/components/ui/skeleton";

export default function InquiriesLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <Skeleton className="h-14 rounded-lg" />
      <Skeleton className="h-80 rounded-lg" />
      <span className="sr-only">問い合わせ一覧を読み込み中</span>
    </div>
  );
}
