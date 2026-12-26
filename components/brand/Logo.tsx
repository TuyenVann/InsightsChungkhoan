import { LOGO } from "./logo-paths";

// Logo bản D: "insights" với chữ i giữa là cây nến xanh (thân cao bằng x-height, hai râu ngắn bằng nhau),
// "CHỨNG KHOÁN" nằm dưới, canh phải theo đuôi chữ. Toàn bộ là path cố định nên đúng tỉ lệ ở mọi cỡ.
// - full: chữ + dòng CHỨNG KHOÁN  - word: chỉ chữ insights  - icon: chỉ cây nến (khi thu menu, favicon)

const GREEN = "#29a587";
const c = LOGO.candle;

function Candle({ color = GREEN }: { color?: string }) {
  return (
    <>
      <line x1={c.cx} y1={c.top} x2={c.cx} y2={c.bottom} stroke={color} strokeWidth={c.wick} strokeLinecap="round" />
      <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={c.rx} fill={color} />
    </>
  );
}

type Props = { variant?: "full" | "word" | "icon"; className?: string; title?: string };

export default function Logo({ variant = "full", className, title = "Insights Chứng Khoán" }: Props) {
  if (variant === "icon") {
    // Khung vuông quanh cây nến.
    const size = c.bottom - c.top + 8;
    const vb = `${c.cx - size / 2} ${c.top - 4} ${size} ${size}`;
    return (
      <svg viewBox={vb} className={className} role="img" aria-label={title}>
        <Candle />
      </svg>
    );
  }
  return (
    <svg viewBox={variant === "full" ? LOGO.viewBox : LOGO.viewBoxWord} className={className} role="img" aria-label={title}>
      <path d={LOGO.word} fill="currentColor" />
      <Candle />
      {variant === "full" && <path d={LOGO.sub} fill="currentColor" opacity={0.55} />}
    </svg>
  );
}
