"use client";

import { useActionState } from "react";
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
    <form action={action} className="space-y-3">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <label className="block text-sm">
        <span className="font-medium text-[var(--text)]">ステータス</span>
        <select
          name="status"
          defaultValue={currentStatus}
          disabled={pending}
          className="mt-1 block w-full max-w-xs rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {INQUIRY_STATUS_LABELS[status]} ({status})
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[#173a5a] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {pending ? "更新中..." : "ステータスを更新"}
      </button>
      {state.success ? (
        <p className="text-sm text-emerald-800" role="status">
          {state.success}
        </p>
      ) : null}
      {state.error ? (
        <p className="text-sm text-red-800" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
