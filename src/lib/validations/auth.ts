import { z } from "zod";
import { emailSchema } from "@/lib/validations/inquiry";

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;
