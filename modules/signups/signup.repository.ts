import type { NewSignup, Signup, SignupFilter, SignupPatch, SignupStats } from "./signup.types";

/** Khách gửi form: chỉ cần quyền tạo. */
export interface SignupWriter {
  create(input: NewSignup): Promise<void>;
}

/** Admin xem và xử lý. */
export interface SignupAdminRepository {
  list(filter: SignupFilter, limit?: number): Promise<Signup[]>;
  stats(): Promise<SignupStats>;
  update(id: number, patch: SignupPatch): Promise<void>;
}

export type SignupRepository = SignupWriter & SignupAdminRepository;
