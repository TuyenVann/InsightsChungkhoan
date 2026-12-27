// Chữ cố định của giao diện (tiêu đề phần, nút, nhãn form...). Nội dung Tuyển sửa trong Admin nằm ở content/, không ở đây.
// `en` phải có đủ khoá như `vi` (TypeScript báo lỗi nếu thiếu). Client component chỉ nhận phần chữ nó cần qua props.
import type { Locale } from "./locale";

type SectionText = { ghost: string; title: string; small: string; hand: string };

const vi = {
  langName: "Tiếng Việt",
  meta: {
    home: {
      title: "Bùi Văn Tuyển · Tư vấn chứng khoán SSI | Insights Chứng Khoán",
      description: "Nhận định thị trường, chiến lược giao dịch và đồng hành mở tài khoản SSI cùng Bùi Văn Tuyển. Tham gia cộng đồng Insights Chứng Khoán.",
    },
    portfolio: {
      title: "Về Tuyển · Portfolio | Insights Chứng Khoán",
      description: "Bùi Văn Tuyển: tư vấn chứng khoán tại SSI, 5 năm lập trình, thương hiệu thể thao ALC – Anh Lính Chì. Kỹ năng, dự án và hành trình.",
    },
    moments: {
      title: "Khoảnh khắc · Bùi Văn Tuyển | Insights Chứng Khoán",
      description: "Những khoảnh khắc của Tuyển: chứng khoán, thể thao cùng ALC – Anh Lính Chì và cuộc sống.",
    },
  },
  header: { openMenu: "Mở menu", closeMenu: "Đóng menu", mainMenu: "Menu chính", theme: "Chuyển giao diện sáng hoặc tối", lang: "Chọn ngôn ngữ", later: "cập nhật sau" },
  hero: { hello: "Xin chào,", iAm: "mình là", roleLead: "Mình là", portraitAlt: "Ảnh chân dung" },
  home: { joinZalo: "Tham gia nhóm Zalo", openAccount: "Mở tài khoản SSI", aboutMe: "Về Tuyển" },
  portfolio: { kicker: "Portfolio", seeMoments: "Xem khoảnh khắc", contact: "Liên hệ", openAccount: "Mở tài khoản SSI cùng Tuyển" },
  sections: {
    about: { ghost: "Về mình", title: "Về mình", small: "Câu", hand: "chuyện của mình" },
    services: { ghost: "Dịch vụ", title: "Mình làm gì", small: "Các", hand: "dịch vụ" },
    skills: { ghost: "Kỹ năng", title: "Kỹ năng", small: "Thế", hand: "mạnh của mình" },
    projects: { ghost: "Dự án", title: "Dự án & ALC", small: "Những", hand: "gì mình làm" },
    journey: { ghost: "Hành trình", title: "Hành trình", small: "Câu", hand: "chuyện nghề" },
    testimonials: { ghost: "Cảm nhận", title: "Cảm nhận", small: "Khách", hand: "hàng nói gì" },
    posts: { ghost: "Bài viết", title: "Bài viết đề xuất", small: "Góc", hand: "nhìn của mình" },
    community: { ghost: "Cộng đồng", title: "Tham gia cộng đồng", small: "Bảng", hand: "quyền lợi" },
    contact: { ghost: "Liên hệ", title: "Liên hệ", small: "Cùng", hand: "trao đổi nhé" },
    moments: { ghost: "Moments", title: "Khoảnh khắc", small: "Chứng khoán,", hand: "thể thao & cuộc sống" },
  } satisfies Record<string, SectionText>,
  journey: { education: "Học vấn", experience: "Kinh nghiệm" },
  posts: { min: "phút đọc", read: "Đọc bài", all: "Xem tất cả bài viết" },
  popular: "Phổ biến",
  updateLater: "Cập nhật sau",
  contactActions: { mail: "Gửi email" },
  seeMore: "Xem thêm",
  footer: { rights: "Bảo lưu mọi quyền.", disclaimer: "Nội dung mang tính tham khảo, không phải khuyến nghị đầu tư." },
  socials: { later: "cập nhật sau" },
  form: {
    name: "Họ và tên",
    contact: "Email / SĐT",
    interest: "Bạn quan tâm",
    // Giá trị gửi đi luôn là tiếng Việt (khớp ràng buộc trong DB), chỉ chữ hiển thị đổi theo ngôn ngữ.
    interests: { "Thành viên": "Thành viên", "Khách hàng": "Khách hàng", "Khách hàng VIP": "Khách hàng VIP", "Hợp tác lập trình": "Hợp tác lập trình" },
    note: "Lời nhắn",
    privacy: "* Thông tin chỉ dùng để Tuyển liên hệ lại.",
    submit: "Gửi đăng ký",
    sending: "Đang gửi...",
    thanks: "Cảm ơn bạn đã đăng ký!",
    thanksText: "Tuyển đã nhận được thông tin và sẽ liên hệ lại với bạn sớm.",
    again: "Gửi thêm",
    error: "Gửi chưa được, bạn thử lại nhé.",
    offline: "Gửi chưa được, bạn kiểm tra mạng rồi thử lại nhé.",
    /** Lỗi từ máy chủ viết bằng tiếng Việt; trang tiếng Anh dùng câu chung thay vì hiện nguyên văn. */
    showServerError: true,
  },
  gallery: {
    all: "Tất cả",
    categories: { "chung-khoan": "Chứng khoán", "the-thao": "Thể thao / ALC", "cuoc-song": "Cuộc sống" },
    filterLabel: "Lọc theo nhóm",
    year: "Năm",
    photos: "ảnh",
    emptyTitle: "Sắp có ảnh",
    emptyText: "Những khoảnh khắc đầu tiên đang được chọn lọc. Quay lại sau nhé.",
    close: "Đóng",
    prev: "Ảnh trước",
    next: "Ảnh sau",
  },
};

export type Dictionary = typeof vi;
export type FormText = Dictionary["form"];
export type GalleryText = Dictionary["gallery"];

const en: Dictionary = {
  langName: "English",
  meta: {
    home: {
      title: "Bùi Văn Tuyển · SSI Stock Advisor | Insights Chứng Khoán",
      description: "Market outlooks, trading strategies and help opening an SSI account with Bùi Văn Tuyển. Join the Insights Chứng Khoán community.",
    },
    portfolio: {
      title: "About Tuyển · Portfolio | Insights Chứng Khoán",
      description: "Bùi Văn Tuyển: stock advisor at SSI, 5 years in software development, and the ALC – Anh Lính Chì sports brand. Skills, projects and journey.",
    },
    moments: {
      title: "Moments · Bùi Văn Tuyển | Insights Chứng Khoán",
      description: "Tuyển's moments: the stock market, sports with ALC – Anh Lính Chì, and everyday life.",
    },
  },
  header: { openMenu: "Open menu", closeMenu: "Close menu", mainMenu: "Main menu", theme: "Toggle light or dark mode", lang: "Choose language", later: "coming soon" },
  hero: { hello: "Hello,", iAm: "I'm", roleLead: "I'm", portraitAlt: "Portrait of" },
  home: { joinZalo: "Join the Zalo group", openAccount: "Open an SSI account", aboutMe: "About Tuyển" },
  portfolio: { kicker: "Portfolio", seeMoments: "See moments", contact: "Contact", openAccount: "Open an SSI account with Tuyển" },
  sections: {
    about: { ghost: "About", title: "About me", small: "My", hand: "story" },
    services: { ghost: "Services", title: "What I do", small: "My", hand: "services" },
    skills: { ghost: "Skills", title: "Skills", small: "My", hand: "strengths" },
    projects: { ghost: "Projects", title: "Projects & ALC", small: "Things", hand: "I work on" },
    journey: { ghost: "Journey", title: "Journey", small: "My", hand: "career story" },
    testimonials: { ghost: "Reviews", title: "Testimonials", small: "What", hand: "clients say" },
    posts: { ghost: "Blog", title: "Recommended reads", small: "In", hand: "Vietnamese" },
    community: { ghost: "Community", title: "Join the community", small: "Member", hand: "benefits" },
    contact: { ghost: "Contact", title: "Contact", small: "Let's", hand: "talk" },
    moments: { ghost: "Moments", title: "Moments", small: "Stocks,", hand: "sports & life" },
  },
  journey: { education: "Education", experience: "Experience" },
  posts: { min: "min read", read: "Read", all: "See all posts" },
  popular: "Popular",
  updateLater: "Coming soon",
  contactActions: { mail: "Send email" },
  seeMore: "See more",
  footer: { rights: "All rights reserved.", disclaimer: "For reference only, not investment advice." },
  socials: { later: "coming soon" },
  form: {
    name: "Full name",
    contact: "Email / Phone",
    interest: "I'm interested in",
    interests: { "Thành viên": "Member", "Khách hàng": "Client", "Khách hàng VIP": "VIP client", "Hợp tác lập trình": "Software collaboration" },
    note: "Message",
    privacy: "* Your details are only used for Tuyển to get back to you.",
    submit: "Send",
    sending: "Sending...",
    thanks: "Thanks for signing up!",
    thanksText: "Tuyển has received your details and will contact you soon.",
    again: "Send another",
    error: "Couldn't send. Please check your details and try again.",
    offline: "Couldn't send. Please check your connection and try again.",
    showServerError: false,
  },
  gallery: {
    all: "All",
    categories: { "chung-khoan": "Stocks", "the-thao": "Sports / ALC", "cuoc-song": "Life" },
    filterLabel: "Filter by category",
    year: "Year",
    photos: "photos",
    emptyTitle: "Photos coming soon",
    emptyText: "The first moments are being picked. Check back soon.",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
  },
};

const dictionaries: Record<Locale, Dictionary> = { vi, en };
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];
