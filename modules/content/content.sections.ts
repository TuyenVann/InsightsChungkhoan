// Mô tả các phần nội dung Tuyển sửa được trong trang quản lý.
// Mỗi phần có giá trị mặc định lấy từ content/site.ts; khi đã lưu trong Admin thì bản lưu được dùng thay.
import { z } from "zod";
import * as site from "@/content/site";
import type { SectionKey } from "./content.types";
import type { Field } from "./content.fields";

export type { Field } from "./content.fields";

/** Trang mà phần nội dung xuất hiện, để Admin nhóm lại cho dễ tìm. */
/** "blog": sửa ở /quan-ly-blog/ho-so, không hiện trong /admin. */
export type SectionPage = "home" | "portfolio" | "shared" | "blog";
export const SECTION_PAGES: { page: SectionPage; title: string; desc: string; href?: string }[] = [
  { page: "home", title: "Trang tư vấn", desc: "Trang /tu-van : dịch vụ, gói cộng đồng, cảm nhận, liên hệ.", href: "/tu-van" },
  { page: "portfolio", title: "Portfolio", desc: "Trang /tuyen : về mình, kỹ năng, dự án & ALC, hành trình.", href: "/tuyen" },
  { page: "shared", title: "Dùng chung", desc: "Đầu trang và link đăng ký dùng trên nhiều trang.", href: "/" },
];

export type Section = {
  key: SectionKey;
  page: SectionPage;
  title: string;
  desc: string;
  /** Phần là một danh sách (mảng) thay vì một nhóm trường. */
  root: Extract<Field, { type: "list" | "group" }>;
  defaults: unknown;
};

const t = (key: string, label: string, help?: string): Field => ({ type: "text", key, label, help });
const ta = (key: string, label: string, help?: string): Field => ({ type: "textarea", key, label, help });
/** Chữ dùng chung cho mọi ngôn ngữ (tên riêng, đường dẫn ảnh, link nội bộ): tab EN của Admin ẩn đi. */
const sh = (key: string, label: string, help?: string): Field => ({ type: "text", key, label, help, shared: true });
const url = (key: string, label: string, help?: string): Field => ({ type: "url", key, label, help, optional: true });

const entryFields: Field[] = [
  t("title", "Tên"),
  t("sub", "Vai trò / chuyên ngành"),
  t("period", "Thời gian", "Ví dụ: 01/2022 – 05/2024, hoặc Hiện tại"),
  ta("text", "Mô tả"),
];

export const sections: Section[] = [
  {
    key: "profile",
    page: "shared",
    title: "Đầu trang",
    desc: "Tên, vai trò chạy chữ, lời giới thiệu, huy hiệu và ô số liệu cạnh ảnh (trang chủ và đầu trang Portfolio).",
    defaults: site.profile,
    root: {
      type: "group",
      key: "profile",
      label: "Đầu trang",
      fields: [
        sh("firstName", "Họ và tên đệm"),
        sh("lastName", "Tên (chữ viền)"),
        sh("brand", "Tên logo góc trái"),
        { type: "strings", key: "roles", label: "Vai trò chạy chữ", help: "Mỗi dòng một vai trò" },
        ta("intro", "Giới thiệu ngắn"),
        t("badge", "Huy hiệu phía trên lời chào"),
        sh("portrait", "Ảnh chân dung (trang chủ)", "Đường dẫn ảnh, ví dụ images/portrait.webp"),
        sh("portfolioPhoto", "Ảnh toàn thân (Portfolio)", "Ảnh tách nền, dáng đứng dọc. Ví dụ images/portfolio.webp"),
        t("backdrop", "Chữ mờ phía sau"),
        {
          type: "list",
          key: "stats",
          label: "Ô số liệu cạnh ảnh",
          itemLabel: "ô số liệu",
          titleKey: "bottom",
          fields: [
            sh("value", "Con số"),
            { type: "bool", key: "plus", label: "Có dấu +" },
            t("top", "Dòng trên"),
            t("bottom", "Dòng dưới"),
          ],
        },
      ],
    },
  },
  {
    key: "links",
    page: "shared",
    title: "Link đăng ký",
    desc: "Link nhóm Zalo và link mở tài khoản SSI dùng ở các nút trên trang.",
    defaults: site.links,
    root: {
      type: "group",
      key: "links",
      label: "Link",
      fields: [url("zaloGroup", "Nhóm Zalo cộng đồng"), url("openAccount", "Mở tài khoản SSI (link giới thiệu)")],
    },
  },
  {
    key: "socials",
    page: "home",
    title: "Mạng xã hội · Trang chủ",
    desc: "Icon ở trang chủ (GitHub không hiện ở trang này). Để trống thì icon vẫn hiện nhưng không bấm được.",
    defaults: site.socials,
    root: {
      type: "group",
      key: "socials",
      label: "Mạng xã hội",
      fields: [url("tiktok", "TikTok"), url("facebook", "Facebook"), url("zalo", "Zalo cá nhân"), url("github", "GitHub")],
    },
  },
  {
    key: "portfolioSocials",
    page: "portfolio",
    title: "Mạng xã hội · Portfolio",
    desc: "Icon ở trang Portfolio và Khoảnh khắc. Để trống thì icon vẫn hiện nhưng không bấm được.",
    defaults: site.portfolioSocials,
    root: {
      type: "group",
      key: "portfolioSocials",
      label: "Mạng xã hội",
      fields: [url("tiktok", "TikTok"), url("facebook", "Facebook"), url("zalo", "Zalo cá nhân"), url("github", "GitHub")],
    },
  },
  {
    key: "about",
    page: "portfolio",
    title: "Về mình",
    desc: "Câu chuyện của bạn và các dòng thông tin nhanh.",
    defaults: site.about,
    root: {
      type: "group",
      key: "about",
      label: "Về mình",
      fields: [
        { type: "strings", key: "paragraphs", label: "Các đoạn văn", multiline: true, help: "Mỗi ô là một đoạn" },
        {
          type: "list",
          key: "facts",
          label: "Thông tin nhanh",
          itemLabel: "dòng",
          titleKey: "label",
          fields: [t("label", "Nhãn"), t("value", "Nội dung")],
        },
      ],
    },
  },
  {
    key: "services",
    page: "home",
    title: "Dịch vụ",
    desc: "Các thẻ dịch vụ.",
    defaults: site.services,
    root: {
      type: "list",
      key: "services",
      label: "Dịch vụ",
      itemLabel: "dịch vụ",
      titleKey: "title",
      fields: [t("kicker", "Nhóm"), t("title", "Tên"), ta("text", "Mô tả"), sh("link", "Link", "Link ngoài hoặc #muc-trong-trang"), t("linkLabel", "Chữ trên link")],
    },
  },
  {
    key: "skills",
    page: "portfolio",
    title: "Kỹ năng",
    desc: "Các nhóm kỹ năng hiện dạng thẻ.",
    defaults: site.skills,
    root: {
      type: "list",
      key: "skills",
      label: "Kỹ năng",
      itemLabel: "nhóm",
      titleKey: "group",
      fields: [t("group", "Tên nhóm"), { type: "strings", key: "items", label: "Kỹ năng", help: "Mỗi dòng một kỹ năng" }],
    },
  },
  {
    key: "works",
    page: "portfolio",
    title: "Dự án & ALC",
    desc: "Thẻ dự án phần mềm và các trụ cột ALC.",
    defaults: site.works,
    root: {
      type: "list",
      key: "works",
      label: "Dự án",
      itemLabel: "dự án",
      titleKey: "title",
      fields: [
        {
          type: "select",
          key: "cat",
          label: "Nhóm",
          options: [
            { value: "dev", label: "Dự án phần mềm" },
            { value: "alc", label: "ALC – Anh Lính Chì" },
          ],
        },
        t("tags", "Dòng nhỏ phía trên"),
        t("title", "Tên"),
        ta("text", "Mô tả"),
        t("art", "Chữ trên ảnh minh hoạ"),
      ],
    },
  },
  {
    key: "alc",
    page: "portfolio",
    title: "Câu nói ALC",
    desc: "Dải trích dẫn dưới phần dự án.",
    defaults: site.alc,
    root: { type: "group", key: "alc", label: "ALC", fields: [ta("quote", "Câu trích dẫn"), t("tagline", "Khẩu hiệu")] },
  },
  {
    key: "experience",
    page: "portfolio",
    title: "Kinh nghiệm",
    desc: "Cột Kinh nghiệm trong phần Hành trình. Mục trên cùng mở sẵn.",
    defaults: site.experience,
    root: { type: "list", key: "experience", label: "Kinh nghiệm", itemLabel: "nơi làm", titleKey: "title", fields: entryFields },
  },
  {
    key: "education",
    page: "portfolio",
    title: "Học vấn",
    desc: "Cột Học vấn trong phần Hành trình.",
    defaults: site.education,
    root: { type: "list", key: "education", label: "Học vấn", itemLabel: "mục", titleKey: "title", fields: entryFields },
  },
  {
    key: "tiers",
    page: "home",
    title: "Gói cộng đồng",
    desc: "Ba gói Thành viên, Khách hàng, VIP: quyền lợi, điều kiện và nút bấm.",
    defaults: site.tiers,
    root: {
      type: "list",
      key: "tiers",
      label: "Gói",
      itemLabel: "gói",
      titleKey: "name",
      fields: [
        t("kicker", "Dòng nhỏ phía trên"),
        t("name", "Tên gói"),
        t("price", "Giá / nhãn lớn"),
        ta("text", "Điều kiện / mô tả"),
        {
          type: "list",
          key: "items",
          label: "Quyền lợi",
          itemLabel: "quyền lợi",
          titleKey: "label",
          fields: [t("label", "Quyền lợi"), { type: "bool", key: "on", label: "Có trong gói" }],
        },
        t("cta", "Chữ trên nút"),
        sh("href", "Link nút", "Link ngoài hoặc #lien-he"),
        { type: "bool", key: "popular", label: "Gắn nhãn Phổ biến" },
      ],
    },
  },
  {
    key: "testimonials",
    page: "home",
    title: "Cảm nhận khách hàng",
    desc: "Chỉ thêm cảm nhận thật. Danh sách trống thì phần này tự ẩn.",
    defaults: site.testimonials,
    root: {
      type: "list",
      key: "testimonials",
      label: "Cảm nhận",
      itemLabel: "cảm nhận",
      titleKey: "name",
      fields: [t("name", "Tên"), t("role", "Mô tả ngắn"), ta("text", "Lời cảm nhận")],
    },
  },
  {
    key: "contact",
    page: "home",
    title: "Thông tin liên hệ",
    desc: "Để trống thì hiện “Cập nhật sau”.",
    defaults: site.contact,
    root: {
      type: "list",
      key: "contact",
      label: "Liên hệ",
      itemLabel: "dòng",
      titleKey: "label",
      fields: [
        {
          type: "select",
          key: "icon",
          label: "Biểu tượng",
          options: [
            { value: "map", label: "Địa chỉ" },
            { value: "user", label: "Người" },
            { value: "mail", label: "Email" },
            { value: "phone", label: "Điện thoại" },
          ],
        },
        t("label", "Nhãn"),
        t("value", "Nội dung"),
      ],
    },
  },
  {
    key: "author",
    page: "blog",
    title: "Hồ sơ tác giả",
    desc: "Trang tác giả của blog.",
    defaults: site.author,
    root: {
      type: "group",
      key: "author",
      label: "Hồ sơ",
      fields: [
        sh("name", "Tên hiển thị"),
        sh("cover", "Ảnh bìa"),
        sh("intro", "Giới thiệu ngắn"),
        { type: "strings", key: "about", label: "Giới thiệu", multiline: true, shared: true },
        { type: "list", key: "links", label: "Liên kết", itemLabel: "liên kết", titleKey: "label", fields: [sh("label", "Tên"), url("url", "Link")] },
      ],
    },
  },
];

const byKey = new Map<string, Section>(sections.map((s) => [s.key, s]));
export const sectionByKey = (key: string): Section | undefined => byKey.get(key);

// Dựng zod schema từ mô tả trường để kiểm tra dữ liệu trước khi lưu.
function fieldSchema(f: Field): z.ZodType {
  switch (f.type) {
    case "text":
    case "textarea":
      return z.string().trim().max(5000);
    case "url":
      // Thiếu http(s):// thì tự thêm https:// (ví dụ "facebook.com/tuyen").
      return z.preprocess(
        (v) => (typeof v === "string" && v.trim() && !/^https?:\/\//i.test(v.trim()) ? `https://${v.trim()}` : typeof v === "string" ? v.trim() : v),
        z.union([z.literal(""), z.url({ protocol: /^https?$/, error: `${f.label}: link chưa đúng` })]),
      );
    case "bool":
      return z.boolean();
    case "select":
      return z.enum(f.options.map((o) => o.value) as [string, ...string[]]);
    case "strings":
      return z.array(z.string().trim().max(5000)).max(100);
    case "list":
      return z.array(groupSchema(f.fields)).max(100);
    case "group":
      return groupSchema(f.fields);
  }
}

const groupSchema = (fields: Field[]) => z.object(Object.fromEntries(fields.map((f) => [f.key, fieldSchema(f)])));

// Dựng schema một lần cho mỗi phần rồi dùng lại (trang chủ parse 13 phần mỗi lần render).
const schemaCache = new Map<SectionKey, z.ZodType>();
export function sectionSchema(s: Section): z.ZodType {
  let schema = schemaCache.get(s.key);
  if (!schema) schemaCache.set(s.key, (schema = fieldSchema(s.root)));
  return schema;
}
