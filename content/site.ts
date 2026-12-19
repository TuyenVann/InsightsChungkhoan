// Nội dung của trang. Hiện là nội dung mẫu: ở bước 3 phần này sẽ chuyển sang trang quản lý
// để Tuyển tự sửa mà không cần đụng vào code.

export const profile = {
  name: "Tuyển",
  role: "Nhà đầu tư chứng khoán · Developer",
  brand: "Tuyển Insights",
  headline: "Chào, mình là Tuyển.",
  intro:
    "Dân thể thao, developer và nhà đầu tư. Mình viết nhận định chứng khoán ở Tuyển Insights và kể chuyện tập luyện ở ALC – Anh Lính Chì.",
  // Điền số thật từ trang quản lý. Để trống thì hiện dấu gạch.
  stats: [
    { value: "", label: "năm trên thị trường" },
    { value: "", label: "thành viên cộng đồng" },
    { value: "", label: "bài nhận định" },
  ],
};

export const nav = [
  { href: "#ve-minh", label: "Về mình" },
  { href: "#alc", label: "ALC" },
  { href: "#dich-vu", label: "Chứng khoán" },
  { href: "#kinh-nghiem", label: "Kinh nghiệm" },
  { href: "#cong-dong", label: "Cộng đồng" },
  { href: "#bai-viet", label: "Bài viết" },
  { href: "#lien-he", label: "Liên hệ" },
];

// Phần "Về mình". Bản nháp từ những gì Tuyển đã chia sẻ, Tuyển sửa lại theo giọng của mình.
export const about = {
  paragraphs: [
    "Mình là Tuyển, đang sống ở Bảo Lộc. Mình tập Karate từ thời phổ thông, rồi học Đại học Thể dục Thể thao, chuyên ngành Giáo dục thể chất. Thể thao từng là phần rất quan trọng trong cuộc sống của mình, và giờ vẫn vậy.",
    "Ngoài thể thao, mình là developer, và dùng nền tảng đó để tự xây công cụ phục vụ việc đầu tư. Mình chia sẻ nhận định thị trường và đồng hành cùng nhà đầu tư cá nhân trong cộng đồng Tuyển Insights.",
  ],
  facts: [
    { label: "Sống tại", value: "Bảo Lộc" },
    { label: "Học", value: "ĐH Thể dục Thể thao, Giáo dục thể chất" },
    { label: "Nghề", value: "Developer · Nhà đầu tư" },
    { label: "Thương hiệu", value: "Tuyển Insights · ALC" },
  ],
};

// ALC – Anh Lính Chì. Lấy từ bản sắc thương hiệu ALC Tuyển đã xác định.
export const alc = {
  name: "ALC – Anh Lính Chì",
  tagline: "Khiếm khuyết nhưng vẫn nhiệt huyết.",
  quote: "Cơ thể mình thay đổi nhưng tình yêu cho thể thao thì không. Mình chỉ thay đổi cách chơi nó.",
  intro:
    "ALC là kênh của một người yêu thể thao, theo đuổi lối sống năng động và chủ động chăm sóc bản thân trong điều kiện vận động khác biệt. Không kể khổ, không phi thường, chỉ là trải nghiệm thật.",
  sports: ["Nhảy dây", "Chạy bộ", "Hiking", "Trekking", "Bơi", "Calisthenics"],
  values: [
    { title: "Yêu thể thao", text: "Thể thao là một phần cuộc sống, không chỉ là thành tích." },
    { title: "Kỷ luật", text: "Giữ thói quen tập và chăm sóc bản thân, kể cả ngày chán." },
    { title: "Chủ động", text: "Không để hoàn cảnh quyết định toàn bộ cách sống." },
    { title: "Chân thực", text: "Dám nói ngày tệ, buổi tập hỏng, sản phẩm dở." },
    { title: "Tích cực", text: "Vui thật, chán thật, không lạc quan giả tạo." },
    { title: "Trải nghiệm", text: "Sẵn sàng thử môn mới, nơi mới, điều mới." },
  ],
  pillars: ["Cảm xúc thể thao", "Adaptive Athlete", "Dinh dưỡng & phục hồi", "Lifestyle", "Cinematic", "Review"],
  tiktok: "",
};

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
