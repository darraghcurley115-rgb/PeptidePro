'use client'

interface ProgressRingProps {
  pct: number         // 0–100
  size?: number       // px, default 160
  stroke?: number     // px, default 12
  color?: string
  trackColor?: string
  label?: React.ReactNode
}

export default function ProgressRing({
  pct,
  size = 160,
  stroke = 12,
  color = 'var(--acc)',
  trackColor = 'var(--s2)',
  label,
}: ProgressRingProps) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
        className="absolute inset-0"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>

      {/* Center label */}
      <div className="relative z-10 flex flex-col items-center justify-center select-none">
        {label ?? (
          <>
            <span className="text-3xl font-bold" style={{ color: 'var(--t1)' }}>
              {pct}%
            </span>
            <span className="text-xs" style={{ color: 'var(--t3)' }}>
              done
            </span>
          </>
        )}
      </div>
    </div>
  )
}
