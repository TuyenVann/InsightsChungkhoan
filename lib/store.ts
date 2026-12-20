import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { hasSupabase, demoMode } from "./env";
import { authClient, publicClient } from "./supabase/server";

export type SignupStatus = "new" | "contacted" | "done" | "spam";
export type Signup = {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  interest: string;
  note: string | null;
  status: SignupStatus;
  admin_note: string | null;
};
export type ContentRow = { key: string; data: unknown; updated_at: string };

export class StoreUnavailable extends Error {}

// Ghi/đọc dữ liệu riêng tư đi qua phiên đăng nhập của admin; RLS từ chối nếu không phải admin.
const admin = () => authClient();

// ---- Bản lưu tạm trên máy cho chế độ demo ----
const dataDir = path.join(process.cwd(), ".data");
async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(dataDir, file), "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(file: string, value: unknown) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(path.join(dataDir, file), JSON.stringify(value, null, 2));
}

function ensure() {
  if (!hasSupabase && !demoMode) throw new StoreUnavailable("Chưa cấu hình Supabase");
}

// ---- Nội dung trang ----
export async function listContent(): Promise<ContentRow[]> {
  if (!hasSupabase) return demoMode ? readJson<ContentRow[]>("content.json", []) : [];
  const { data, error } = await publicClient().from("site_content").select("key, data, updated_at");
  if (error) {
    console.error("site_content:", error.message);
    return [];
  }
  return data as ContentRow[];
}

export async function saveContent(key: string, data: unknown) {
  ensure();
  const updated_at = new Date().toISOString();
  if (!hasSupabase) {
    const rows = (await readJson<ContentRow[]>("content.json", [])).filter((r) => r.key !== key);
    await writeJson("content.json", [...rows, { key, data, updated_at }]);
    return;
  }
  const { error } = await (await admin()).from("site_content").upsert({ key, data, updated_at });
  if (error) throw new Error(error.message);
}

export async function deleteContent(key: string) {
  ensure();
  if (!hasSupabase) {
    const rows = (await readJson<ContentRow[]>("content.json", [])).filter((r) => r.key !== key);
    await writeJson("content.json", rows);
    return;
  }
  const { error } = await (await admin()).from("site_content").delete().eq("key", key);
  if (error) throw new Error(error.message);
}

// ---- Danh sách đăng ký ----
export async function insertSignup(s: Pick<Signup, "name" | "phone" | "interest" | "note">) {
  ensure();
  if (!hasSupabase) {
    const rows = await readJson<Signup[]>("signups.json", []);
    const id = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    rows.push({ id, created_at: new Date().toISOString(), status: "new", admin_note: null, ...s });
    await writeJson("signups.json", rows);
    return;
  }
  const { error } = await publicClient().from("signups").insert(s);
  if (error) throw new Error(error.message);
}

export async function listSignups(): Promise<Signup[]> {
  ensure();
  if (!hasSupabase) {
    const rows = await readJson<Signup[]>("signups.json", []);
    return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const { data, error } = await (await admin())
    .from("signups")
    .select("id, created_at, name, phone, interest, note, status, admin_note")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return data as Signup[];
}

export async function updateSignup(id: number, patch: Partial<Pick<Signup, "status" | "admin_note">>) {
  ensure();
  if (!hasSupabase) {
    const rows = await readJson<Signup[]>("signups.json", []);
    await writeJson(
      "signups.json",
      rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
    return;
  }
  const { error } = await (await admin()).from("signups").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
}
