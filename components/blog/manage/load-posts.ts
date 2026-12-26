import type { PostAdminService } from "@/modules/posts/post.service";
import type { PostSummary } from "@/modules/posts/post.types";

/** Mọi bài của tác giả, kèm câu báo lỗi dễ hiểu khi DB chưa sẵn sàng. */
export async function loadPosts(posts: PostAdminService): Promise<{ list: PostSummary[]; error?: string }> {
  try {
    return { list: await posts.listAll() };
  } catch (e) {
    const msg = (e as Error).message;
    return { list: [], error: /posts/.test(msg) ? "DB chưa có bảng bài viết. Chạy lại supabase/schema.sql trên Supabase rồi tải lại trang." : msg };
  }
}
