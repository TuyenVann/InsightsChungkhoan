import { z } from "zod";
import { INTERESTS, SIGNUP_STATUSES } from "./signup.types";

// Cùng quy tắc với ràng buộc `signups_valid` trong supabase/schema.sql.
export const SignupInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+().\s-]{8,20}$/, "Số điện thoại chưa đúng"),
  interest: z.enum(INTERESTS),
  note: z.string().trim().max(1000).optional().default(""),
  website: z.string().optional(), // bẫy spam: người thật không điền ô này
});

export const SignupPatchSchema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(SIGNUP_STATUSES).optional(),
  admin_note: z.string().trim().max(2000).optional(),
});

export const SignupStatusSchema = z.enum(SIGNUP_STATUSES);
