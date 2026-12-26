// Nội dung mặc định của các trang. Phần nào đã lưu trong Admin thì bản lưu được dùng thay.

export const profile = {
  firstName: "Bùi Văn",
  lastName: "Tuyển",
  brand: "Tuyển",
  roles: ["Tư vấn chứng khoán", "Nhà đầu tư", "Software Developer", "Anh Lính Chì"],
  intro:
    "Tư vấn chứng khoán tại SSI, 7 năm đầu tư, 5 năm lập trình và là người mê thể thao. Mình viết nhận định ở Tuyển Insights và kể chuyện tập luyện ở ALC.",
  portrait: "images/portrait.webp",
  /** Ảnh toàn thân tách nền ở đầu trang Portfolio. */
  portfolioPhoto: "images/portfolio.webp",
  badge: "Tư vấn chứng khoán · SSI",
  stats: [
    { value: "7", plus: true, top: "Năm", bottom: "đầu tư" },
    { value: "5", plus: true, top: "Năm", bottom: "lập trình" },
  ],
  backdrop: "Insights",
};

export const links = {
  zaloGroup: "https://zalo.me/g/0emrlpv3hf8ngfgc6e8s",
  openAccount: "https://iboard.ssi.com.vn/open-account?mgm=8D0924",
};

// Mạng xã hội ở trang chủ (tư vấn).
export const socials = {
  tiktok: "",
  facebook: "",
  zalo: "",
  github: "https://github.com/TuyenVann",
};

// Mạng xã hội ở trang Portfolio và Khoảnh khắc (kênh cá nhân, ALC).
export const portfolioSocials: typeof socials = {
  tiktok: "https://www.tiktok.com/@anhlinhchii",
  facebook: "https://www.facebook.com/TuyenVann.dev",
  zalo: "",
  github: "https://github.com/TuyenVann",
};

// Trang tác giả của blog (/tac-gia/tuyen). Sửa ở Quản lý blog → Hồ sơ.
export const author = {
  /** Tên hiển thị trên blog. */
  name: "Bùi Văn Tuyển",
  /** Đường dẫn ảnh bìa trong kho "posts"; trống thì dùng nền mặc định. */
  cover: "",
  intro: "Mình viết về phân tích cổ phiếu, nhận định thị trường và kiến thức đầu tư cho người mới.",
  about: [
    "Mình là Bùi Văn Tuyển, tư vấn chứng khoán tại SSI. Ở đây mình viết về phân tích cổ phiếu, nhận định thị trường và kiến thức đầu tư cho người mới.",
    "Nếu có câu hỏi về bài viết hoặc danh mục của bạn, cứ nhắn cho mình.",
  ],
  links: [
    { label: "Facebook", url: portfolioSocials.facebook },
    { label: "TikTok", url: portfolioSocials.tiktok },
    { label: "GitHub", url: portfolioSocials.github },
  ],
};

// Menu ☰ của các trang phụ. Trang tư vấn (/tu-van) không có menu.
export const menu = [
  { href: "/", label: "Blog" },
  { href: "/tu-van", label: "Tư vấn" },
  { href: "/tuyen", label: "Portfolio" },
  { href: "/tuyen/khoanh-khac", label: "Khoảnh khắc" },
  { href: "/tu-van#lien-he", label: "Liên hệ" },
];

export const about = {
  paragraphs: [
    "Mình là Bùi Văn Tuyển. Hiện mình làm tư vấn chứng khoán tại SSI, đồng hành cùng nhà đầu tư cá nhân từ lúc mở tài khoản, xây dựng danh mục đến theo dõi và quản trị rủi ro mỗi ngày.",
    "Mình đã đầu tư chứng khoán 7 năm, đi qua đủ các nhịp tăng, giảm và đi ngang của thị trường. Điều mình rút ra là đầu tư bền vững đến từ kỷ luật và kế hoạch rõ ràng, không phải từ tin đồn hay cảm xúc. Đó cũng là tinh thần mình mang vào cộng đồng Tuyển Insights: nhận định có cơ sở, chiến lược có điểm vào, điểm cắt lỗ và tỷ trọng cụ thể.",
    "Trước khi chuyển hẳn sang chứng khoán, mình có 5 năm làm Software Developer, xây ứng dụng web, desktop và mobile trong mảng tự động hoá marketing. Nền tảng đó giúp mình làm việc với dữ liệu nhanh hơn và tự xây công cụ theo dõi thị trường cho mình và khách hàng.",
    "Ngoài công việc, mình là dân thể thao: tập Karate từ thời phổ thông, học Đại học Thể dục Thể thao chuyên ngành Giáo dục thể chất. Giờ mình vẫn tập đều và chia sẻ hành trình đó ở kênh ALC – Anh Lính Chì.",
  ],
  facts: [
    { label: "Đang làm", value: "Tư vấn chứng khoán tại SSI" },
    { label: "Kinh nghiệm", value: "7 năm đầu tư · 5 năm lập trình" },
    { label: "Học", value: "FPT Polytechnic · ĐH Thể dục Thể thao" },
    { label: "Thương hiệu", value: "Tuyển Insights · ALC" },
  ],
};

export const services = [
  {
    kicker: "Chứng khoán",
    title: "Nhận định thị trường",
    text: "Bản tin mỗi phiên: xu hướng chỉ số, dòng tiền, nhóm ngành đáng chú ý và các mốc cần theo dõi.",
    link: "https://zalo.me/g/0emrlpv3hf8ngfgc6e8s",
    linkLabel: "Vào nhóm Zalo",
  },
  {
    kicker: "Chứng khoán",
    title: "Chiến lược giao dịch",
    text: "Kế hoạch mua bán rõ điểm vào, điểm cắt lỗ và tỷ trọng, phù hợp với khẩu vị rủi ro của từng người.",
    link: "#cong-dong",
    linkLabel: "Xem quyền lợi",
  },
  {
    kicker: "Cộng đồng",
    title: "Đồng hành cùng khách hàng",
    text: "Hỗ trợ mở tài khoản SSI, xây dựng danh mục và theo dõi định kỳ cho khách hàng trong nhóm.",
    link: "https://iboard.ssi.com.vn/open-account?mgm=8D0924",
    linkLabel: "Mở tài khoản",
  },
  {
    kicker: "Lập trình",
    title: "Web & ứng dụng",
    text: "Xây web, landing page, công cụ tự động hoá và tích hợp API cho cá nhân và doanh nghiệp.",
    link: "#lien-he",
    linkLabel: "Liên hệ",
  },
];

export const skills = [
  { group: "Ngôn ngữ", items: ["JavaScript", "TypeScript", "PHP"] },
  { group: "Framework", items: ["NodeJS", "NestJS", "ReactJS", "NextJS", "Angular", "Laravel", "Ionic", "Electron"] },
  { group: "Cơ sở dữ liệu", items: ["MySQL", "MongoDB", "PostgreSQL"] },
  { group: "Công cụ & nền tảng", items: ["Git", "Docker", "AWS EC2", "Redis", "Jira", "Trello"] },
  { group: "Cách làm việc", items: ["Agile/Scrum", "Tích hợp API", "Debugging", "Unit testing"] },
  { group: "Thể thao", items: ["Karate", "Nhảy dây", "Chạy bộ", "Hiking", "Trekking", "Bơi", "Calisthenics"] },
];

export type Work = { cat: "dev" | "alc"; tags: string; title: string; text: string; art: string };

export const workTabs = [
  { id: "all", label: "Tất cả" },
  { id: "dev", label: "Dự án phần mềm" },
  { id: "alc", label: "ALC – Anh Lính Chì" },
];

export const works: Work[] = [
  {
    cat: "dev",
    tags: "Web app · ATP Software",
    title: "Simple Page",
    text: "Trình tạo landing page cho doanh nghiệp, tìm kiếm thời gian thực và dashboard đo hiệu quả quảng cáo.",
    art: "Web",
  },
  {
    cat: "dev",
    tags: "Desktop & mobile · ATP Software",
    title: "Simple Zalo",
    text: "Tự động hoá quản lý bạn bè và nhóm, lọc dữ liệu và đồng bộ Google Sheets. Giao diện Ionic.",
    art: "Zalo",
  },
  {
    cat: "dev",
    tags: "Đồ án · Spring Boot, Angular",
    title: "Eduhome",
    text: "Nền tảng học trực tuyến cho giáo viên bán khoá học. Đạt điểm tuyệt đối trước hội đồng bảo vệ.",
    art: "Edu",
  },
  {
    cat: "alc",
    tags: "ALC · Trụ cột nội dung",
    title: "Cảm xúc thể thao",
    text: "Những khoảnh khắc thật trong quá trình tập luyện, kể cả ngày chán hay buổi tập hỏng.",
    art: "Cảm xúc",
  },
  {
    cat: "alc",
    tags: "ALC · Trụ cột nội dung",
    title: "Adaptive Athlete",
    text: "Hành trình chơi thể thao với điều kiện vận động khác biệt, và cách mình thích nghi.",
    art: "Athlete",
  },
  {
    cat: "alc",
    tags: "ALC · Trụ cột nội dung",
    title: "Lifestyle & Review",
    text: "Một ngày của ALC, cuộc sống ở Bảo Lộc, và review đồ thể thao mình dùng thật.",
    art: "Lifestyle",
  },
];

export const alc = {
  quote: "Cơ thể mình thay đổi nhưng tình yêu cho thể thao thì không. Mình chỉ thay đổi cách chơi nó.",
  tagline: "Khiếm khuyết nhưng vẫn nhiệt huyết",
};

export type Entry = { title: string; sub: string; period: string; text: string };

export const education: Entry[] = [
  { title: "FPT Polytechnic", sub: "Lập trình phần mềm", period: "TP. HCM", text: "Đồ án Eduhome đạt điểm tuyệt đối trước hội đồng bảo vệ." },
  { title: "Đại học Thể dục Thể thao", sub: "Giáo dục thể chất", period: "", text: "Từng có định hướng chuyên sâu về Karate." },
  { title: "Karate", sub: "Từ thời phổ thông", period: "", text: "Nền tảng thể thao đầu tiên của mình." },
];

export const experience: Entry[] = [
  {
    title: "SSI",
    sub: "Tư vấn chứng khoán",
    period: "Hiện tại",
    text: "Tư vấn đầu tư, hỗ trợ khách hàng mở tài khoản, xây dựng danh mục và theo dõi thị trường mỗi ngày.",
  },
  {
    title: "Modelty Strategy & Consulting",
    sub: "Software Developer",
    period: "Từ 08/2024",
    text: "Backend NestJS và frontend ReactJS/NextJS, thiết kế database, tích hợp API bên thứ ba và message queue, triển khai AWS EC2, caching với Redis.",
  },
  {
    title: "ATP Software",
    sub: "Software Developer",
    period: "01/2022 – 05/2024",
    text: "Phát triển Simple Page (trình tạo landing page, dashboard quảng cáo) và Simple Zalo (tự động hoá quản lý bạn bè, nhóm) trong các sprint Agile.",
  },
  {
    title: "Tuyển Insights",
    sub: "Sáng lập",
    period: "Hiện tại",
    text: "Viết nhận định thị trường, vận hành cộng đồng và đồng hành cùng nhà đầu tư cá nhân.",
  },
];

// Chỉ thêm cảm nhận thật. Danh sách trống thì phần này tự ẩn.
export const testimonials: { name: string; role: string; text: string }[] = [];

export const tiers = [
  {
    kicker: "Cho người mới",
    name: "Thành viên",
    cta: "Vào nhóm Zalo",
    href: "https://zalo.me/g/0emrlpv3hf8ngfgc6e8s",
    price: "0đ",
    text: "Theo dõi thị trường cùng cộng đồng, không mất phí.",
    items: [
      { label: "Tham gia nhóm cộng đồng", on: true },
      { label: "Bản tin nhận định mỗi phiên", on: true },
      { label: "Chiến lược giao dịch chi tiết", on: false },
      { label: "Hỗ trợ trực tiếp trong phiên", on: false },
    ],
    popular: false,
  },
  {
    kicker: "Mở tài khoản SSI qua mình",
    name: "Khách hàng",
    cta: "Mở tài khoản",
    href: "https://iboard.ssi.com.vn/open-account?mgm=8D0924",
    price: "Mở TK",
    text: "Điều kiện cụ thể Tuyển sẽ điền trong trang quản lý.",
    items: [
      { label: "Toàn bộ quyền lợi Thành viên", on: true },
      { label: "Chiến lược giao dịch chi tiết", on: true },
      { label: "Nhóm khách hàng riêng", on: true },
      { label: "Hỗ trợ trực tiếp trong phiên", on: true },
    ],
    popular: true,
  },
  {
    kicker: "Cho danh mục lớn",
    name: "Khách hàng VIP",
    cta: "Liên hệ",
    href: "#lien-he",
    price: "VIP",
    text: "Cho tài khoản đạt ngưỡng giá trị Tuyển đặt ra.",
    items: [
      { label: "Toàn bộ quyền lợi Khách hàng", on: true },
      { label: "Rà soát danh mục định kỳ", on: true },
      { label: "Ưu đãi phí và lãi vay theo chính sách", on: true },
      { label: "Trao đổi 1-1 theo lịch", on: true },
    ],
    popular: false,
  },
];

// Để trống thì hiện "Cập nhật sau". Dòng Email và Điện thoại tự thành link bấm được (gửi mail, gọi điện).
export const contact = [
  { icon: "map", label: "Địa chỉ", value: "TP. Hồ Chí Minh" },
  { icon: "user", label: "Hợp tác", value: "Sẵn sàng trao đổi" },
  { icon: "mail", label: "Email", value: "tuyenvann.97@gmail.com" },
  { icon: "phone", label: "Điện thoại / Zalo", value: "0797 324 777" },
];
