import assert from "node:assert/strict";
import { test } from "node:test";
import { inquiryStatusUpdateSchema } from "./inquiry.ts";

test("accepts a valid status update payload", () => {
  const parsed = inquiryStatusUpdateSchema.safeParse({
    inquiryId: "11111111-1111-4111-8111-111111111111",
    status: "IN_PROGRESS",
  });

  assert.equal(parsed.success, true);
});

test("rejects a non-uuid inquiry id", () => {
  const parsed = inquiryStatusUpdateSchema.safeParse({
    inquiryId: "not-a-uuid",
    status: "NEW",
  });

  assert.equal(parsed.success, false);
});

test("rejects an unknown status", () => {
  const parsed = inquiryStatusUpdateSchema.safeParse({
    inquiryId: "11111111-1111-4111-8111-111111111111",
    status: "DONE",
  });

  assert.equal(parsed.success, false);
});
