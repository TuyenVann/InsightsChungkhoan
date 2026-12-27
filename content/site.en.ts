// Bản tiếng Anh của nội dung mặc định trong content/site.ts.
// Chỉ chứa chữ (link, ảnh, số liệu, nhóm... luôn lấy từ bản tiếng Việt). Danh sách phải cùng thứ tự với bản tiếng Việt.
// Chỉ dùng khi phần tiếng Việt chưa được sửa trong Admin; đã sửa thì bản dịch soạn ở tab EN của Admin.
import type { Entry, Work } from "./site";

type Text<T> = T extends string ? string : T extends (infer U)[] ? Text<U>[] : T extends object ? { [K in keyof T]?: Text<T[K]> } : never;

export const menu = [
  { href: "/", label: "Blog" },
  { href: "/tu-van", label: "Advisory" },
  { href: "/tuyen", label: "Portfolio" },
  { href: "/tuyen/khoanh-khac", label: "Moments" },
  { href: "/tu-van#lien-he", label: "Contact" },
];

export const workTabs = [
  { id: "all", label: "All" },
  { id: "dev", label: "Software projects" },
  { id: "alc", label: "ALC – Anh Lính Chì" },
];

export const profile: Text<typeof import("./site").profile> = {
  roles: ["a stock advisor", "an investor", "a software developer", "Anh Lính Chì"],
  intro:
    "Stock advisor at SSI, 7 years of investing, 5 years of programming and a big sports fan. I write market outlooks at Tuyển Insights and share my training at ALC.",
  badge: "Stock advisor · SSI",
  stats: [
    { top: "Years", bottom: "investing" },
    { top: "Years", bottom: "coding" },
  ],
  backdrop: "Insights",
};

export const about: Text<typeof import("./site").about> = {
  paragraphs: [
    "I'm Bùi Văn Tuyển. I work as a stock advisor at SSI, supporting individual investors from opening an account and building a portfolio to tracking it and managing risk every day.",
    "I've been investing in stocks for 7 years and have been through every kind of market: up, down and sideways. What I've learned is that lasting returns come from discipline and a clear plan, not from rumors or emotions. That's the spirit I bring to the Tuyển Insights community: outlooks backed by reasoning, and strategies with clear entry points, stop-losses and position sizes.",
    "Before moving fully into stocks, I spent 5 years as a Software Developer, building web, desktop and mobile apps for marketing automation. That background helps me work with data faster and build my own market-tracking tools for myself and my clients.",
    "Outside work, I'm a sports person: I've trained in Karate since high school and studied Physical Education at the University of Sports. I still train regularly and share that journey on my ALC – Anh Lính Chì channel.",
  ],
  facts: [
    { label: "Now", value: "Stock advisor at SSI" },
    { label: "Experience", value: "7 years investing · 5 years coding" },
    { label: "Studied", value: "FPT Polytechnic · University of Sports" },
    { label: "Brands", value: "Tuyển Insights · ALC" },
  ],
};

export const services: Text<typeof import("./site").services> = [
  {
    kicker: "Stocks",
    title: "Market outlook",
    text: "A note every session: index trend, money flow, sectors to watch and the key levels to follow.",
    linkLabel: "Join the Zalo group",
  },
  {
    kicker: "Stocks",
    title: "Trading strategy",
    text: "Buy and sell plans with clear entries, stop-losses and position sizes, matched to each person's risk appetite.",
    linkLabel: "See benefits",
  },
  {
    kicker: "Community",
    title: "Client support",
    text: "Help opening an SSI account, building a portfolio and regular check-ins for clients in the group.",
    linkLabel: "Open an account",
  },
  {
    kicker: "Programming",
    title: "Web & apps",
    text: "Websites, landing pages, automation tools and API integrations for individuals and businesses.",
    linkLabel: "Contact",
  },
];

export const skills: Text<typeof import("./site").skills> = [
  { group: "Languages" },
  { group: "Frameworks" },
  { group: "Databases" },
  { group: "Tools & platforms" },
  { group: "Ways of working", items: ["Agile/Scrum", "API integration", "Debugging", "Unit testing"] },
  { group: "Sports", items: ["Karate", "Jump rope", "Running", "Hiking", "Trekking", "Swimming", "Calisthenics"] },
];

export const works: Text<Work[]> = [
  { tags: "Web app · ATP Software", text: "A landing page builder for businesses, with real-time search and an ad performance dashboard." },
  { tags: "Desktop & mobile · ATP Software", text: "Automates managing friends and groups, filters data and syncs with Google Sheets. Ionic interface." },
  { tags: "Graduation project · Spring Boot, Angular", text: "An online learning platform for teachers to sell courses. Received a perfect score from the review board." },
  {
    tags: "ALC · Content pillar",
    title: "Sports emotions",
    text: "Real moments from training, including the boring days and the sessions that go wrong.",
    art: "Emotions",
  },
  { tags: "ALC · Content pillar", text: "My journey playing sports with a different way of moving, and how I adapt." },
  { tags: "ALC · Content pillar", text: "A day in the life of ALC, living in Bảo Lộc, and reviews of sports gear I really use." },
];

export const alc: Text<typeof import("./site").alc> = {
  quote: "My body changed, but my love for sports didn't. I just changed the way I play.",
  tagline: "Imperfect, still passionate",
};

export const education: Text<Entry[]> = [
  { sub: "Software development", period: "Ho Chi Minh City", text: "My Eduhome graduation project received a perfect score from the review board." },
  { title: "University of Sports", sub: "Physical Education", text: "Once aimed to specialize in Karate." },
  { sub: "Since high school", text: "My first sports foundation." },
];

export const experience: Text<Entry[]> = [
  {
    sub: "Stock advisor",
    period: "Now",
    text: "Investment advice, helping clients open accounts, building portfolios and following the market every day.",
  },
  {
    period: "From 08/2024",
    text: "NestJS backend and ReactJS/NextJS frontend, database design, third-party API and message queue integration, AWS EC2 deployment, caching with Redis.",
  },
  {
    text: "Built Simple Page (landing page builder, ad dashboard) and Simple Zalo (friend and group management automation) in Agile sprints.",
  },
  { sub: "Founder", period: "Now", text: "Writing market outlooks, running the community and supporting individual investors." },
];

export const tiers: Text<typeof import("./site").tiers> = [
  {
    kicker: "For beginners",
    name: "Member",
    cta: "Join the Zalo group",
    price: "Free",
    text: "Follow the market with the community, free of charge.",
    items: [
      { label: "Join the community group" },
      { label: "Market outlook every session" },
      { label: "Detailed trading strategies" },
      { label: "Direct support during sessions" },
    ],
  },
  {
    kicker: "Open an SSI account with me",
    name: "Client",
    cta: "Open an account",
    price: "SSI",
    text: "Tuyển will fill in the exact conditions in the admin page.",
    items: [
      { label: "All Member benefits" },
      { label: "Detailed trading strategies" },
      { label: "Private client group" },
      { label: "Direct support during sessions" },
    ],
  },
  {
    kicker: "For larger portfolios",
    name: "VIP client",
    cta: "Contact",
    price: "VIP",
    text: "For accounts that reach the value threshold Tuyển sets.",
    items: [
      { label: "All Client benefits" },
      { label: "Regular portfolio reviews" },
      { label: "Fee and margin rate offers per policy" },
      { label: "Scheduled 1-on-1 calls" },
    ],
  },
];

export const contact: Text<typeof import("./site").contact> = [
  { label: "Address", value: "Ho Chi Minh City" },
  { label: "Collaboration", value: "Happy to talk" },
  { label: "Email" },
  { label: "Phone / Zalo" },
];
