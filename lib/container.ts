import "server-only";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { hasSupabase, demoMode } from "./env";
import { createAuthClient, createSessionClient, getPublicClient } from "./supabase/clients";
import type { AdminUser, AuthGateway } from "@/modules/auth/auth.gateway";
import { SupabaseAuthGateway } from "@/modules/auth/supabase-auth.gateway";
import { DemoKeyGate, DisabledKeyGate, SupabaseKeyGate, type KeyGate } from "@/modules/auth/key-gate";
import { DemoAuthGateway, DisabledAuthGateway } from "@/modules/auth/static-auth.gateway";
import type { ContentRepository } from "@/modules/content/content.repository";
import { ContentService } from "@/modules/content/content.service";
import { SupabaseContentRepository } from "@/modules/content/supabase-content.repository";
import { LocalContentRepository } from "@/modules/content/local-content.repository";
import { NullContentRepository } from "@/modules/content/null-content.repository";
import type { SignupRepository } from "@/modules/signups/signup.repository";
import { SupabaseSignupRepository } from "@/modules/signups/supabase-signup.repository";
import { LocalSignupRepository } from "@/modules/signups/local-signup.repository";
import { NullSignupRepository } from "@/modules/signups/null-signup.repository";
import { NoopNotifier, ResendNotifier, type SignupNotifier } from "@/modules/signups/signup.notifier";
import { SignupAdminService, SignupSubmitService } from "@/modules/signups/signup.service";
import type { MomentRepository } from "@/modules/moments/moment.repository";
import { SupabaseMomentRepository } from "@/modules/moments/supabase-moment.repository";
import { LocalMomentRepository } from "@/modules/moments/local-moment.repository";
import { NullMomentRepository } from "@/modules/moments/null-moment.repository";
import { MomentAdminService, MomentService } from "@/modules/moments/moment.service";
import type { PostRepository } from "@/modules/posts/post.repository";
import { SupabasePostRepository } from "@/modules/posts/supabase-post.repository";
import { LocalPostRepository } from "@/modules/posts/local-post.repository";
import { NullPostRepository } from "@/modules/posts/null-post.repository";
import { PostAdminService, PostService } from "@/modules/posts/post.service";
import { PostIntakeService } from "@/modules/posts/post-intake.service";
import { PostStatsService } from "@/modules/posts/post-stats.service";
import { AuthorAdminService, AuthorService } from "@/modules/authors/author.service";
import type { MediaStorage } from "@/modules/media/media.storage";
import { SupabaseMediaStorage } from "@/modules/media/supabase-media.storage";
import { LocalMediaStorage } from "@/modules/media/local-media.storage";
import { NullMediaStorage } from "@/modules/media/null-media.storage";

/**
 * Composition root: nơi DUY NHẤT quyết định dùng Supabase, demo hay "chưa cấu hình".
 * Phần còn lại của app chỉ biết đến service và interface.
 */
type Mode = "supabase" | "demo" | "off";
const mode: Mode = hasSupabase ? "supabase" : demoMode ? "demo" : "off";

// Bản demo dùng chung một instance để hàng đợi ghi file không bị tách đôi.
const MOMENTS_BUCKET = "moments";
const POSTS_BUCKET = "posts";
const local =
  mode === "demo"
    ? {
        content: new LocalContentRepository(),
        signups: new LocalSignupRepository(),
        moments: new LocalMomentRepository(),
        media: new LocalMediaStorage(MOMENTS_BUCKET),
        posts: new LocalPostRepository(),
        postMedia: new LocalMediaStorage(POSTS_BUCKET),
      }
    : null;
const nulls = { content: new NullContentRepository(), signups: new NullSignupRepository(), moments: new NullMomentRepository(), media: new NullMediaStorage(), posts: new NullPostRepository() };

function contentRepo(db: () => SupabaseClient): ContentRepository {
  if (mode === "supabase") return new SupabaseContentRepository(db());
  return local?.content ?? nulls.content;
}

function signupRepo(db: () => SupabaseClient): SignupRepository {
  if (mode === "supabase") return new SupabaseSignupRepository(db());
  return local?.signups ?? nulls.signups;
}

function momentRepo(db: () => SupabaseClient): MomentRepository {
  if (mode === "supabase") return new SupabaseMomentRepository(db());
  return local?.moments ?? nulls.moments;
}

function momentMedia(db: () => SupabaseClient): MediaStorage {
  if (mode === "supabase") return new SupabaseMediaStorage(db(), MOMENTS_BUCKET);
  return local?.media ?? nulls.media;
}

function postRepo(db: () => SupabaseClient): PostRepository {
  if (mode === "supabase") return new SupabasePostRepository(db());
  return local?.posts ?? nulls.posts;
}

function postMedia(db: () => SupabaseClient): MediaStorage {
  if (mode === "supabase") return new SupabaseMediaStorage(db(), POSTS_BUCKET);
  return local?.postMedia ?? nulls.media;
}

function createNotifier(): SignupNotifier {
  const { RESEND_API_KEY, NOTIFY_EMAIL, RESEND_FROM } = process.env;
  if (RESEND_API_KEY && NOTIFY_EMAIL) return new ResendNotifier(RESEND_API_KEY, NOTIFY_EMAIL, RESEND_FROM || undefined);
  return new NoopNotifier();
}

// ---- Phía khách: không đụng cookie, tạo một lần ----
let publicContent: ContentService | undefined;
/** Đọc nội dung trang. Không đọc cookie nên trang chủ vẫn được dựng tĩnh và cache. */
export const getPublicContentService = () => (publicContent ??= new ContentService(contentRepo(getPublicClient)));

let submit: SignupSubmitService | undefined;
export const getSignupSubmitService = () => (submit ??= new SignupSubmitService(signupRepo(getPublicClient), createNotifier()));

let publicMoments: MomentService | undefined;
export const getPublicMomentService = () => (publicMoments ??= new MomentService(momentRepo(getPublicClient), momentMedia(getPublicClient)));

let publicPosts: PostService | undefined;
/** Blog phía khách: client không cookie, RLS chỉ cho thấy bài đã đăng. */
export const getPublicPostService = () => (publicPosts ??= new PostService(postRepo(getPublicClient), postMedia(getPublicClient)));

let publicAuthors: AuthorService | undefined;
export const getPublicAuthorService = () => (publicAuthors ??= new AuthorService(getPublicContentService(), postMedia(getPublicClient)));

// ---- Phía admin: theo từng request (cookie đăng nhập) ----
/** React cache: trong một request, layout và page dùng chung một client và một lần kiểm tra quyền. */
export const getAdminContext = cache(async () => {
  const db = mode === "supabase" ? await createAuthClient() : null;
  const auth: AuthGateway = db ? new SupabaseAuthGateway(db) : mode === "demo" ? new DemoAuthGateway() : new DisabledAuthGateway();
  const contentRows = contentRepo(() => db!);
  const content = new ContentService(contentRows, contentRows);
  return {
    auth,
    content,
    authors: new AuthorAdminService(content, postMedia(() => db!)),
    signups: new SignupAdminService(signupRepo(() => db!)),
    moments: new MomentAdminService(momentRepo(() => db!), momentMedia(() => db!)),
    posts: new PostAdminService(postRepo(() => db!), postMedia(() => db!)),
    postStats: new PostStatsService(postRepo(() => db!)),
  };
});

export const authConfigured = mode !== "off";

export const getAdmin = cache(async (): Promise<AdminUser | null> => (await getAdminContext()).auth.currentAdmin());

/** Chưa đăng nhập admin thì mọi trang /admin (trừ /admin/dang-nhap) đều đưa về trang chủ. */
export async function requireAdmin() {
  const user = await getAdmin();
  if (!user) redirect("/");
  return { user, ...(await getAdminContext()) };
}

// ---- Công cụ tự động: vào bằng khoá, không có cookie ----
/** Chạy `use` với dịch vụ nhận bài nếu khoá đúng; khoá sai thì trả null. Quyền của khoá do RLS giới hạn (chỉ thêm bản nháp). */
export async function withPostIntake<T>(key: string, use: (intake: PostIntakeService) => Promise<T>): Promise<T | null> {
  const db = mode === "supabase" ? createSessionClient() : null;
  const gate: KeyGate = db ? new SupabaseKeyGate(db) : mode === "demo" ? new DemoKeyGate() : new DisabledKeyGate();
  if (!(await gate.enter(key))) return null;
  try {
    return await use(new PostIntakeService(postRepo(() => db!), postMedia(() => db!)));
  } finally {
    await gate.leave();
  }
}
