import { BlogShell } from "../BlogFrame";
import PostEditor from "./PostEditor";
import { getAuthorName } from "@/lib/i18n/blog-text";
import type { Post } from "@/modules/posts/post.types";
import "./editor.css";

export default async function EditorPage({ post }: { post: Post | null }) {
  return (
    <BlogShell>
      <PostEditor post={post} author={await getAuthorName()} />
    </BlogShell>
  );
}
