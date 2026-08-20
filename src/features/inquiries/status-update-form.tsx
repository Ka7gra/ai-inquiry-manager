"use client";

import { useActionState } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { FOCUS_RING, PRIMARY_BUTTON_CLASS } from "@/components/ui/styles";
import { INQUIRY_STATUS_LABELS, INQUIRY_STATUSES } from "@/types/inquiry";
import type { InquiryStatus } from "@/types/inquiry";
import {
  updateInquiryStatusAction,
  type StatusUpdateState,
} from "@/services/inquiries/actions";

const initialState: StatusUpdateState = {
  error: null,
  success: null,
};

export function StatusUpdateForm({
  inquiryId,
  currentStatus,
}: {
  inquiryId: string;
  currentStatus: InquiryStatus;
}) {
  const [state, action, pending] = useActionState(
    updateInquiryStatusAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <div>
        <p className="text-xs text-[var(--text-muted)]">現在のステータス</p>
        <div className="mt-2">
          <StatusBadge status={currentStatus} />
        </div>
      </div>
      <label className="block text-sm">
        <span className="font-medium">変更後</span>
        <select
          name="status"
          defaultValue={currentStatus}
          disabled={pending}
          className={`mt-1 block w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm ${FOCUS_RING}`}
        >
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {INQUIRY_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={pending} className={PRIMARY_BUTTON_CLASS}>
        {pending ? "保存中..." : "ステータスを保存"}
      </button>
      {state.success ? (
        <p className="text-sm text-[var(--success)]" role="status">
          {state.success}
        </p>
      ) : null}
      {state.error ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
