import type { PostStatsReader } from "./post.repository";
import { addDays, buildStats, viewsByPost, vnDay, type BlogStats, type StatsRange } from "./post.stats";
import type { PostSummary } from "./post.types";

/** Số liệu cho tác giả. Tách khỏi PostAdminService vì chỉ đọc, và sau này lọc theo từng tác giả. */
export class PostStatsService {
  constructor(private readonly repo: PostStatsReader) {}

  /** Lượt xem 7 ngày gần nhất của từng bài (cột "7 ngày" trong danh sách). */
  async lastWeek(now = Date.now()): Promise<Map<number, number>> {
    const from = addDays(vnDay(now), -6);
    return viewsByPost(await this.repo.viewsSince(from), from);
  }

  async overview(posts: PostSummary[], range: StatsRange, now = Date.now()): Promise<BlogStats> {
    const today = vnDay(now);
    const [rows, trackedFrom] = await Promise.all([this.repo.viewsSince(addDays(today, 1 - 2 * range)), this.repo.firstViewDay()]);
    return buildStats(posts, rows, range, today, trackedFrom);
  }
}
