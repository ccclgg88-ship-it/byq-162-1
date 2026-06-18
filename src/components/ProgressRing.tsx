import { useMemo } from 'react'

interface ProgressRingProps {
  size?: number
  strokeWidth?: number
  progress: number
  color: string
  children?: React.ReactNode
}

export function ProgressRing({
  size = 320,
  strokeWidth = 10,
  progress,
  color,
  children,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = useMemo(() => radius * 2 * Math.PI, [radius])
  const dashOffset = useMemo(
    () => circumference - (Math.min(1, Math.max(0, progress)) * circumference),
    [circumference, progress],
  )
  const gradId = `ring-grad-${color.replace('#', '')}`

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="drop-shadow-2xl">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-ring-fg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}
