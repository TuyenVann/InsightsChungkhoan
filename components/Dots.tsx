// Họa tiết chấm tròn viền.
export default function Dots({ cols = 5, rows = 5, className = "" }: { cols?: number; rows?: number; className?: string }) {
  const g = 18;
  return (
    <svg className={`pointer-events-none text-ink ${className}`} width={cols * g} height={rows * g} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => (
        <circle key={i} cx={(i % cols) * g + 4} cy={Math.floor(i / cols) * g + 4} r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      ))}
    </svg>
  );
}
