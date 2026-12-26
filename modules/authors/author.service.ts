import type { ContentService } from "../content/content.service";
import type { MediaStorage } from "../media/media.storage";
import { fail, ok, type Result } from "../shared/result";
import { AUTHOR_NAME_MAX, AUTHOR_SLUGS, type Author, type AuthorProfile } from "./author.types";

/** Phía khách: đọc hồ sơ tác giả. */
export class AuthorService {
  constructor(
    protected readonly content: ContentService,
    protected readonly storage: Pick<MediaStorage, "publicUrl">,
  ) {}

  async get(slug: string): Promise<Author | null> {
    if (!AUTHOR_SLUGS.includes(slug)) return null;
    const { author } = await this.content.getSiteContent();
    return this.toAuthor(slug, author);
  }

  protected toAuthor(slug: string, profile: AuthorProfile): Author {
    return { ...profile, slug, cover_url: profile.cover ? this.storage.publicUrl(profile.cover) : null };
  }
}

/** Phía admin: lưu hồ sơ; đổi ảnh bìa thì xoá ảnh cũ khỏi kho. */
export class AuthorAdminService extends AuthorService {
  constructor(
    content: ContentService,
    private readonly media: MediaStorage,
  ) {
    super(content, media);
  }

  async save(slug: string, input: AuthorProfile): Promise<Result<Author>> {
    const name = String(input.name ?? "").trim().replace(/\s+/g, " ");
    if (!name) return fail("Tên hiển thị không được để trống.");
    if (name.length > AUTHOR_NAME_MAX) return fail(`Tên hiển thị tối đa ${AUTHOR_NAME_MAX} ký tự.`);
    const before = await this.get(slug);
    const profile = {
      ...input,
      name,
      about: input.about?.filter((p) => p.trim()),
      links: input.links?.filter((l) => l.label.trim() && l.url.trim()),
    };
    const r = await this.content.save("author", profile);
    if (!r.ok) return r;
    const saved = r.value as AuthorProfile;
    if (before?.cover && before.cover !== saved.cover)
      await this.media.remove([before.cover]).catch((e) => console.error("authors: không xoá được ảnh cũ,", e.message));
    return ok(this.toAuthor(slug, saved));
  }
}
