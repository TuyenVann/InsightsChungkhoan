// Minh hoạ biểu đồ nến cho phần đầu trang. Dữ liệu là đường giá tượng trưng, không phải số liệu thật.
const closes = [40, 44, 41, 47, 45, 52, 49, 55, 53, 60, 57, 63, 61, 68, 66, 72, 70, 78, 75, 82];

export default function HeroChart() {
  const w = 600, h = 420, pad = 30;
  const step = (w - pad * 2) / closes.length;
  const y = (v: number) => h - pad - ((v - 30) / 60) * (h - pad * 2);
  const candles = closes.map((c, i) => {
    const o = i === 0 ? c - 3 : closes[i - 1];
    const hi = Math.max(o, c) + 3 + (i % 3);
    const lo = Math.min(o, c) - 3 - (i % 2) * 2;
    const x = pad + i * step + step / 2;
    const up = c >= o;
    return { x, o, c, hi, lo, up };
  });
  const line = candles.map((k, i) => `${i ? "L" : "M"}${k.x.toFixed(1)},${y(k.c).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" role="img" aria-label="Minh hoạ biểu đồ giá đi lên">
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={pad} x2={w - pad} y1={pad + f * (h - pad * 2)} y2={pad + f * (h - pad * 2)} stroke="#0a0a0a" strokeOpacity="0.12" strokeDasharray="4 6" />
      ))}
      <path d={`${line} L${candles.at(-1)!.x},${h - pad} L${candles[0].x},${h - pad} Z`} fill="#0a0a0a" fillOpacity="0.06" />
      {candles.map((k, i) => (
        <g key={i}>
          <line x1={k.x} x2={k.x} y1={y(k.hi)} y2={y(k.lo)} stroke="#0a0a0a" strokeWidth="2" />
          <rect
            x={k.x - step * 0.3}
            y={y(Math.max(k.o, k.c))}
            width={step * 0.6}
            height={Math.max(3, Math.abs(y(k.o) - y(k.c)))}
            fill={k.up ? "#0a0a0a" : "#b8f5d0"}
            stroke="#0a0a0a"
            strokeWidth="2"
          />
        </g>
      ))}
      <path d={line} fill="none" stroke="#0a0a0a" strokeWidth="3" strokeLinejoin="round" strokeOpacity="0.85" />
    </svg>
  );
}
