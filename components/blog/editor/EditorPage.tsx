import { BlogShell } from "../BlogFrame";
import PostEditor from "./PostEditor";
import type { Post } from "@/modules/posts/post.types";
import "./editor.css";

export default function EditorPage({ post }: { post: Post | null }) {
  return (
    <BlogShell>
      <PostEditor post={post} />
    </BlogShell>
  );
}
