import type { EvaluateResponse } from "@/lib/constants";

type Verdict = EvaluateResponse["overall"]["verdict"];

const RING_COLORS: Record<Verdict, string> = {
  ready: "#15803d",
  revise: "#b45309",
  avoid: "#c2410c",
};

const SIZE = 148;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScoreRing({ score, verdict }: { score: number; verdict: Verdict }) {
  const clamped = Math.min(100, Math.max(0, score));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);
  const color = RING_COLORS[verdict];

  return (
    <div
      className="relative shrink-0"
      style={{ width: SIZE, height: SIZE }}
      role="img"
      aria-label={`综合评分 ${clamped} 分`}
    >
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">
          {clamped}
        </span>
        <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-faint">
          / 100
        </span>
      </div>
    </div>
  );
}
