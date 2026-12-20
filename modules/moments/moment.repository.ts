import type { MomentPatch, MomentRecord, NewMoment } from "./moment.types";

export interface MomentReader {
  /** Mới nhất trước (ngày chụp, rồi id). */
  list(): Promise<MomentRecord[]>;
}

export interface MomentWriter {
  create(input: NewMoment): Promise<MomentRecord>;
  update(id: number, patch: MomentPatch): Promise<void>;
  /** Xoá và trả về dòng đã xoá (để xoá tiếp file ảnh), null nếu không có. */
  remove(id: number): Promise<MomentRecord | null>;
}

export type MomentRepository = MomentReader & MomentWriter;
