import { fail, ok, ServiceUnavailableError, type Result } from "../shared/result";
import type { SignupAdminRepository, SignupWriter } from "./signup.repository";
import { SignupInputSchema, SignupPatchSchema } from "./signup.schema";
import type { SignupNotifier } from "./signup.notifier";
import type { Signup, SignupFilter, SignupStats } from "./signup.types";

export type SubmitError = { status: 400 | 500 | 503; message: string };

/** Khách gửi form Liên hệ: kiểm tra, lưu, rồi báo Tuyển. */
export class SignupSubmitService {
  constructor(
    private readonly repo: SignupWriter,
    private readonly notifier: SignupNotifier,
  ) {}

  async submit(raw: unknown): Promise<{ ok: true } | ({ ok: false } & SubmitError)> {
    const parsed = SignupInputSchema.safeParse(raw);
    if (!parsed.success) return { ok: false, status: 400, message: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
    const { website, ...input } = parsed.data;
    if (website) return { ok: true }; // bot điền ô bẫy: giả vờ thành công, không lưu

    // Lưu trước, báo sau: lỗi email không làm mất khách.
    try {
      await this.repo.create(input);
    } catch (e) {
      if (e instanceof ServiceUnavailableError) return { ok: false, status: 503, message: "Hệ thống chưa sẵn sàng, bạn nhắn Zalo giúp mình nhé." };
      console.error("signup: lỗi lưu", (e as Error).message);
      return { ok: false, status: 500, message: "Chưa lưu được, bạn thử lại sau ít phút nhé." };
    }
    await this.notifier.notify(input).catch((e) => console.error("signup: lỗi gửi thông báo", e));
    return { ok: true };
  }
}

/** Admin xem, lọc, cập nhật danh sách đăng ký. */
export class SignupAdminService {
  constructor(private readonly repo: SignupAdminRepository) {}

  list(filter: SignupFilter = {}, limit?: number): Promise<Signup[]> {
    return this.repo.list(filter, limit);
  }

  stats(): Promise<SignupStats> {
    return this.repo.stats();
  }

  async update(raw: { id: unknown; status?: unknown; admin_note?: unknown }): Promise<Result> {
    const parsed = SignupPatchSchema.safeParse(raw);
    if (!parsed.success) return fail("Dữ liệu chưa hợp lệ.");
    const { id, ...patch } = parsed.data;
    await this.repo.update(id, patch);
    return ok(undefined);
  }
}
