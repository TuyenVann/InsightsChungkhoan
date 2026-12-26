"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus";
import { Placeholder } from "@tiptap/extensions";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import Icon, { type IconName } from "../Icon";
import PublishDialog from "./PublishDialog";
import { savePost, type SavedPost } from "@/lib/actions/posts";
import { uploadImage, type EditorMeta } from "./editor-shared";
import { postExtensions } from "@/modules/posts/post.extensions";
import { normalizeSymbol, type Post, type PostDoc } from "@/modules/posts/post.types";

// Trình soạn bài kiểu "trang giấy trắng": tiêu đề, mô tả, nội dung. Bôi chữ hiện thanh định dạng; dòng trống có nút ⊕ để chèn.
// Tự lưu nháp 1,5 giây sau lần gõ cuối. Bấm "Đăng bài" mở hộp chọn ảnh bìa, danh mục, mã, tag, hẹn giờ.


const AUTOSAVE_MS = 1500;
type Status = { kind: "idle" | "saving" | "saved" | "error"; text?: string };

const metaOf = (p: Post | null): EditorMeta => ({
  title: p?.title ?? "",
  subtitle: p?.subtitle ?? "",
  summary: p?.summary ?? "",
  cover_path: p?.cover_path ?? null,
  cover_url: p?.cover_url ?? null,
  category: p?.category ?? "phan-tich-ma",
  symbols: p?.symbols ?? [],
  tags: p?.tags ?? [],
  featured: p?.featured ?? false,
  slug: p?.slug ?? "",
});

function autoGrow(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

export default function PostEditor({ post, author }: { post: Post | null; author: string }) {
  const [meta, setMeta] = useState<EditorMeta>(() => metaOf(post));
  const [saved, setSaved] = useState<SavedPost | null>(post);
  const [status, setStatus] = useState<Status>({ kind: post ? "saved" : "idle" });
  const [insertOpen, setInsertOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const subRef = useRef<HTMLTextAreaElement>(null);

  // Giá trị mới nhất cho hàm lưu (tránh closure cũ), và hàng đợi để không lưu chồng hai lần.
  const latest = useRef({ meta, id: post?.id ?? null });
  latest.current.meta = meta;
  const saving = useRef<Promise<SavedPost | null> | null>(null);
  const again = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const editor = useEditor({
    extensions: [...postExtensions, Placeholder.configure({ placeholder: "Viết nội dung bài…" })],
    content: post?.content ?? { type: "doc", content: [] },
    immediatelyRender: false,
    editorProps: { attributes: { class: "b-prose", lang: "vi" } },
    onUpdate: () => schedule(),
  });
  const editorRef = useRef<Editor | null>(null);
  editorRef.current = editor;

  const save = useCallback(async (): Promise<SavedPost | null> => {
    if (saving.current) {
      again.current = true;
      return saving.current;
    }
    const ed = editorRef.current;
    if (!ed) return null;
    const { meta: m, id } = latest.current;
    // Sao chép thành object thường: attrs của ProseMirror không có prototype nên server action làm rơi mất (ảnh mất src).
    const doc = JSON.parse(JSON.stringify(ed.getJSON())) as PostDoc;
    // Bài mới hoàn toàn trống thì chưa tạo bản nháp.
    if (id === null && !m.title.trim() && ed.isEmpty) return null;
    setStatus({ kind: "saving" });
    const run = (async () => {
      const { cover_url: _u, slug, ...fields } = m;
      const r = await savePost(id, { ...fields, slug: slug || undefined, content: doc });
      if (!r.ok) {
        setStatus({ kind: "error", text: r.message });
        return null;
      }
      const s = r.data as SavedPost;
      if (id === null) {
        latest.current.id = s.id;
        // Đổi URL sang /viet-bai/<id> mà không tải lại trình soạn.
        window.history.replaceState(null, "", `/viet-bai/${s.id}`);
      }
      setSaved(s);
      setMeta((cur) => ({ ...cur, slug: s.slug, cover_url: s.cover_url }));
      setStatus({ kind: "saved" });
      return s;
    })();
    saving.current = run;
    try {
      return await run;
    } finally {
      saving.current = null;
      if (again.current) {
        again.current = false;
        void save();
      }
    }
  }, []);

  const schedule = useCallback(() => {
    clearTimeout(timer.current);
    setStatus((s) => (s.kind === "saving" ? s : { kind: "idle", text: "Chưa lưu" }));
    timer.current = setTimeout(() => void save(), AUTOSAVE_MS);
  }, [save]);

  const update = (patch: Partial<EditorMeta>) => {
    setMeta((m) => ({ ...m, ...patch }));
    latest.current.meta = { ...latest.current.meta, ...patch };
    schedule();
  };

  // Cảnh báo khi rời trang lúc còn thay đổi chưa lưu.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (status.kind === "idle" && status.text) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);
  useEffect(() => {
    autoGrow(titleRef.current);
    autoGrow(subRef.current);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function insertImage(file: File) {
    if (!editor) return;
    setBusy("Đang tải ảnh…");
    try {
      const { url } = await uploadImage(file);
      const caption = window.prompt("Chú thích ảnh (có thể bỏ trống):") ?? "";
      editor.chain().focus().setImage({ src: url, alt: caption, title: caption || undefined }).run();
    } catch (e) {
      setStatus({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
      setInsertOpen(false);
    }
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Dán link (để trống để bỏ link):", prev ?? "https://");
    if (url === null) return;
    if (!url.trim() || url === "https://") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  /** Gắn mã: chữ được bôi thành chip dẫn tới /ma/<MÃ>, và thêm mã vào danh sách mã của bài. */
  function tagSymbol() {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const picked = normalizeSymbol(editor.state.doc.textBetween(from, to));
    const sym = picked.length >= 2 && picked.length <= 5 ? picked : normalizeSymbol(window.prompt("Mã cổ phiếu (VD: HPG):") ?? "");
    if (sym.length < 2) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: `/ma/${sym}` }).run();
    if (!meta.symbols.includes(sym) && meta.symbols.length < 5) update({ symbols: [...meta.symbols, sym] });
  }

  const statusText =
    status.kind === "saving"
      ? "Đang lưu…"
      : status.kind === "error"
        ? status.text
        : status.kind === "saved"
          ? "Đã lưu"
          : (status.text ?? "");
  const label = saved?.status === "published" ? (Date.parse(saved.published_at ?? "") > Date.now() ? "Đã hẹn giờ" : "Đã đăng") : "Bản nháp";
  const B = ({ on, onClick, children, title }: { on?: boolean; onClick: () => void; children: React.ReactNode; title: string }) => (
    <button type="button" className={on ? "on" : ""} onMouseDown={(e) => e.preventDefault()} onClick={onClick} title={title} aria-label={title}>
      {children}
    </button>
  );

  // Các khối chèn ở dòng trống (nút ⊕ bên trái), thứ tự giống thói quen soạn bài dài.
  const done = (fn: () => void) => () => {
    fn();
    setInsertOpen(false);
  };
  const insertItems: { label: string; icon: IconName; run: () => void }[] = editor
    ? [
        { label: "Ảnh / biểu đồ", icon: "image", run: () => fileRef.current?.click() },
        { label: "Video YouTube", icon: "video", run: () => setVideoUrl("") },
        { label: "Bảng số liệu", icon: "table", run: done(() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()) },
        { label: "Tiêu đề mục", icon: "heading", run: done(() => editor.chain().focus().setHeading({ level: 2 }).run()) },
        { label: "Trích dẫn", icon: "quote", run: done(() => editor.chain().focus().setBlockquote().run()) },
        { label: "Khối code", icon: "code", run: done(() => editor.chain().focus().setCodeBlock().run()) },
        { label: "Đường kẻ chia phần", icon: "minus", run: done(() => editor.chain().focus().setHorizontalRule().run()) },
      ]
    : [];

  return (
    <>
      <div className="ed-bar">
        <Link href="/" aria-label="Về blog" className="b-logo">
          <Logo variant="full" className="full" />
        </Link>
        <span className={`st ${status.kind === "error" ? "err" : ""}`} role="status">
          {label}
          {statusText ? ` · ${statusText}` : ""}
        </span>
        <span className="b-sp" />
        {saved?.status === "published" && (
          <Link href={`/bai-viet/${saved.slug}`} target="_blank" className="b-btn plain sm">
            Xem bài ↗
          </Link>
        )}
        <button
          type="button"
          className="b-btn green sm"
          disabled={!meta.title.trim() || status.kind === "saving"}
          title={meta.title.trim() ? undefined : "Nhập tiêu đề trước khi đăng"}
          onClick={async () => {
            clearTimeout(timer.current);
            if ((await save()) || latest.current.id) setPublishing(true);
          }}
        >
          {saved?.status === "published" ? "Cập nhật" : "Đăng bài"}
        </button>
        <span style={{ color: "var(--b-mute)" }}>
          <ThemeToggle label="Chuyển giao diện sáng hoặc tối" />
        </span>
        <Link href="/quan-ly-blog" className="b-iconbtn" title="Bài viết của tôi" aria-label="Bài viết của tôi">
          <Icon name="file" />
        </Link>
      </div>

      <div className="ed-doc" data-ins={insertOpen ? "open" : undefined}>
        <textarea
          ref={titleRef}
          className="ed-title"
          rows={1}
          placeholder="Tiêu đề"
          value={meta.title}
          maxLength={200}
          onChange={(e) => {
            autoGrow(e.target);
            update({ title: e.target.value });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              subRef.current?.focus();
            }
          }}
        />
        <textarea
          ref={subRef}
          className="ed-sub"
          rows={1}
          placeholder="Mô tả ngắn (hiện ở trang chủ và khi chia sẻ)"
          value={meta.subtitle}
          maxLength={400}
          onChange={(e) => {
            autoGrow(e.target);
            update({ subtitle: e.target.value });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              editor?.commands.focus("start");
            }
          }}
        />

        {editor && (
          <>
            <BubbleMenu editor={editor} shouldShow={({ editor: ed, from, to }) => from !== to && !ed.isActive("image")}>
              <div className="ed-bubble">
                <B title="Đậm" on={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
                  B
                </B>
                <B title="Nghiêng" on={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
                  <span className="b-serif" style={{ fontStyle: "italic" }}>
                    i
                  </span>
                </B>
                <B title="Link" on={editor.isActive("link") && !String(editor.getAttributes("link").href).startsWith("/ma/")} onClick={setLink}>
                  <Icon name="link" size={17} />
                </B>
                <i />
                <B title="Tiêu đề lớn" on={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                  <span style={{ fontSize: 18 }}>T</span>
                </B>
                <B title="Tiêu đề nhỏ" on={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
                  <span style={{ fontSize: 13 }}>T</span>
                </B>
                <B title="Trích dẫn" on={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                  ❝
                </B>
                <B title="Danh sách" on={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                  ••
                </B>
                <i />
                <B title="Gắn mã cổ phiếu" on={String(editor.getAttributes("link").href ?? "").startsWith("/ma/")} onClick={tagSymbol}>
                  <span className="b-tick" style={{ background: "#2f4a42", color: "#7fe0c4" }}>
                    $ Mã
                  </span>
                </B>
              </div>
            </BubbleMenu>
            <FloatingMenu
              editor={editor}
              options={{ placement: "left-start", offset: 12 }}
              shouldShow={({ state }) => {
                const { $from, empty } = state.selection;
                return empty && $from.parent.type.name === "paragraph" && $from.parent.content.size === 0 && $from.depth === 1;
              }}
            >
              <div className="ed-ins">
                <button
                  type="button"
                  className={`tg ${insertOpen ? "open" : ""}`}
                  onClick={() => {
                    setInsertOpen((o) => !o);
                    setVideoUrl(null);
                  }}
                  aria-label={insertOpen ? "Đóng" : "Chèn khối"}
                  aria-expanded={insertOpen}
                >
                  <Icon name="x" size={20} className="rotate-45" />
                </button>
                {insertOpen && videoUrl === null && (
                  <div className="ops" onKeyDown={(e) => e.key === "Escape" && setInsertOpen(false)}>
                    {insertItems.map((it) => (
                      <button key={it.label} type="button" title={it.label} aria-label={it.label} onClick={it.run}>
                        <Icon name={it.icon} size={20} />
                      </button>
                    ))}
                  </div>
                )}
                {insertOpen && videoUrl !== null && (
                  <input
                    className="embed"
                    autoFocus
                    value={videoUrl}
                    placeholder="Dán link YouTube rồi bấm Enter"
                    onChange={(e) => setVideoUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setVideoUrl(null);
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      const ok = editor.chain().focus().setYoutubeVideo({ src: videoUrl.trim() }).run();
                      if (!ok) return setStatus({ kind: "error", text: "Link chưa đúng dạng YouTube" });
                      setVideoUrl(null);
                      setInsertOpen(false);
                    }}
                  />
                )}
              </div>
            </FloatingMenu>
          </>
        )}
        <EditorContent editor={editor} />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void insertImage(f);
          }}
        />
      </div>

      {busy && <div className="ed-busy">{busy}</div>}
      {publishing && latest.current.id && (
        <PublishDialog
          id={latest.current.id}
          author={author}
          meta={meta}
          saved={saved}
          onChange={update}
          save={save}
          onClose={() => setPublishing(false)}
          onPublished={(s) => {
            setSaved(s);
            setPublishing(false);
            setStatus({ kind: "saved" });
          }}
        />
      )}
    </>
  );
}
