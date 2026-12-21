import { z } from "zod";
import { INTERESTS, SIGNUP_STATUSES } from "./signup.types";

// Cùng quy tắc với ràng buộc `signups_valid` trong supabase/schema.sql.
const PHONE = /^[0-9+().\s-]{8,20}$/;
const emailSchema = z.email().max(200);

/** Ô "Email / SĐT": có @ thì là email, không thì là số điện thoại. */
const contact = z
  .string({ error: "Vui lòng nhập email hoặc số điện thoại" })
  .trim()
  .min(1, "Vui lòng nhập email hoặc số điện thoại")
  .transform((v, ctx) => {
    if (v.includes("@")) {
      if (emailSchema.safeParse(v).success) return { email: v.toLowerCase(), phone: null };
      ctx.addIssue({ code: "custom", message: "Email chưa đúng" });
    } else if (PHONE.test(v)) return { phone: v, email: null };
    else ctx.addIssue({ code: "custom", message: "Số điện thoại chưa đúng" });
    return z.NEVER;
  });

// Cùng quy tắc với ràng buộc `signups_valid` trong supabase/schema.sql.
export const SignupInputSchema = z
  .object({
    name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
    contact,
    interest: z.enum(INTERESTS),
    note: z.string().trim().max(1000).optional().default(""),
    website: z.string().optional(), // bẫy spam: người thật không điền ô này
  })
  .transform(({ contact, ...rest }) => ({ ...rest, ...contact }));

export const SignupPatchSchema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(SIGNUP_STATUSES).optional(),
  admin_note: z.string().trim().max(2000).optional(),
});

export const SignupStatusSchema = z.enum(SIGNUP_STATUSES);
