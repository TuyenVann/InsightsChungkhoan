// Nội dung của trang. Hiện là nội dung mẫu: ở bước 3 phần này sẽ chuyển sang trang quản lý
// để Tuyển tự sửa mà không cần đụng vào code.

export const profile = {
  name: "Tuyển",
  role: "Nhà đầu tư chứng khoán · Developer",
  brand: "Tuyển Insights",
  headline: "Đầu tư có kỷ luật, dựa trên dữ liệu.",
  intro:
    "Mình chia sẻ nhận định thị trường, chiến lược giao dịch và đồng hành cùng nhà đầu tư cá nhân trong cộng đồng Tuyển Insights.",
  // Điền số thật từ trang quản lý. Để trống thì hiện dấu gạch.
  stats: [
    { value: "", label: "năm trên thị trường" },
    { value: "", label: "thành viên cộng đồng" },
    { value: "", label: "bài nhận định" },
  ],
};

export const nav = [
  { href: "#gioi-thieu", label: "Giới thiệu" },
  { href: "#dich-vu", label: "Dịch vụ" },
  { href: "#kinh-nghiem", label: "Kinh nghiệm" },
  { href: "#cong-dong", label: "Cộng đồng" },
  { href: "#bai-viet", label: "Bài viết" },
  { href: "#lien-he", label: "Liên hệ" },
];

export const services = [
  {
    title: "Nhận định thị trường",
    text: "Bản tin mỗi phiên: xu hướng chỉ số, dòng tiền, nhóm ngành đáng chú ý và các mốc cần theo dõi.",
  },
  {
    title: "Chiến lược giao dịch",
    text: "Kế hoạch mua bán rõ điểm vào, điểm cắt lỗ và tỷ trọng, phù hợp với khẩu vị rủi ro của từng người.",
  },
  {
    title: "Đồng hành cùng khách hàng",
    text: "Hỗ trợ mở tài khoản, xây dựng danh mục và theo dõi định kỳ cho khách hàng trong nhóm.",
  },
  {
    title: "Công cụ & dữ liệu",
    text: "Với nền tảng developer, mình tự xây công cụ lọc cổ phiếu và theo dõi danh mục để ra quyết định nhanh hơn.",
  },
];

export const experience = [
  {
    period: "Hiện tại",
    title: "Sáng lập Tuyển Insights",
    place: "Cộng đồng đầu tư",
    text: "Viết nhận định hằng ngày, vận hành nhóm và đồng hành cùng khách hàng.",
  },
  {
    period: "20xx – nay",
    title: "Vị trí công việc",
    place: "Tên công ty",
    text: "Mô tả ngắn những gì bạn làm và kết quả đạt được.",
  },
  {
    period: "20xx – 20xx",
    title: "Software Developer",
    place: "Tên công ty",
    text: "Mô tả ngắn dự án, công nghệ và vai trò của bạn.",
  },
];

export const tiers = [
  {
    name: "Thành viên",
    price: "Miễn phí",
    note: "Cho người mới bắt đầu",
    conditions: ["Tham gia nhóm cộng đồng", "Tuân thủ nội quy nhóm"],
    benefits: ["Bản tin nhận định mỗi phiên", "Bài phân tích trên trang", "Hỏi đáp trong nhóm"],
    featured: false,
  },
  {
    name: "Khách hàng",
    price: "Mở tài khoản",
    note: "Phổ biến nhất",
    conditions: ["Mở tài khoản qua mình", "Điều kiện cụ thể do bạn điền"],
    benefits: [
      "Toàn bộ quyền lợi Thành viên",
      "Chiến lược giao dịch chi tiết",
      "Nhóm khách hàng riêng",
      "Hỗ trợ trực tiếp trong phiên",
    ],
    featured: true,
  },
  {
    name: "Khách hàng VIP",
    price: "Theo điều kiện",
    note: "Cho danh mục lớn",
    conditions: ["Giá trị tài khoản theo ngưỡng bạn đặt"],
    benefits: [
      "Toàn bộ quyền lợi Khách hàng",
      "Rà soát danh mục định kỳ",
      "Ưu đãi phí và lãi vay theo chính sách",
    ],
    featured: false,
  },
];

export const posts = [
  {
    date: "2026-12-18",
    tag: "Nhận định",
    title: "Thị trường tuần tới: các mốc hỗ trợ cần theo dõi",
    excerpt: "Tóm tắt diễn biến tuần qua và kịch bản cho tuần mới.",
  },
  {
    date: "2026-12-15",
    tag: "Kiến thức",
    title: "Quản trị rủi ro: cắt lỗ thế nào cho đúng",
    excerpt: "Ba nguyên tắc giúp bảo toàn vốn trong giai đoạn biến động.",
  },
  {
    date: "2026-12-10",
    tag: "Ngành",
    title: "Nhóm ngân hàng: điều gì đang dẫn dắt dòng tiền",
    excerpt: "Góc nhìn về định giá và lợi nhuận của nhóm ngân hàng.",
  },
];

export const contact = {
  zalo: "",
  phone: "",
  email: "",
  facebook: "",
  tiktok: "",
};
