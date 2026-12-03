import React, { useId } from 'react'

/**
 * Multi-Segment SVG Donut Chart for Earnings Breakdown / Daily Goal
 */
export function EarningsDonutChart({ segments, centerTop, centerBottom, size = 124 }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1
  const radius = 44
  const circumference = 2 * Math.PI * radius

  const computedSegments = segments.reduce((acc, seg) => {
    const prevCumulative = acc.length > 0 ? acc[acc.length - 1].nextCumulative : 0
    const sliceLen = (seg.value / total) * circumference
    acc.push({
      ...seg,
      dashArray: `${Math.max(0, sliceLen - 3)} ${circumference}`,
      dashOffset: -prevCumulative,
      nextCumulative: prevCumulative + sliceLen,
    })
    return acc
  }, [])

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={radius} fill="none" stroke="#EDE9FE" strokeWidth="13" />
        {computedSegments.map((seg) => (
          <circle
            key={seg.label}
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={seg.dashArray}
            strokeDashoffset={seg.dashOffset}
            className="transition-all duration-500"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="tabular-nums font-display text-sm font-extrabold text-[#181433]">
          {centerTop}
        </span>
        <span className="text-[9px] font-bold tracking-wider uppercase text-[#68628A]">
          {centerBottom}
        </span>
      </div>
    </div>
  )
}

/**
 * Smooth SVG Mint-Turquoise Area Line Graph
 */
export function YieldLineGraph({
  points = [14.2, 18.5, 16.8, 21.4, 19.6, 23.1, 24.5],
  labels = ['M', 'T', 'W', 'T', 'F', 'S', 'T'],
  height = 88,
}) {
  const uid = useId().replace(/:/g, '')
  const width = 260
  const padX = 10
  const padY = 12
  const min = Math.min(...points) * 0.85
  const max = Math.max(...points) * 1.08
  const span = max - min || 1

  const coords = points.map((val, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2)
    const y = height - padY - ((val - min) / span) * (height - padY * 2)
    return { x, y, val }
  })

  // Smooth cubic bezier path
  let linePath = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i]
    const p1 = coords[i + 1]
    const cx = (p0.x + p1.x) / 2
    linePath += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`
  }

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`
  const last = coords[coords.length - 1]

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id={`stroke-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D4AFF" />
            <stop offset="55%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed guides */}
        <line x1="8" y1={height * 0.28} x2={width - 8} y2={height * 0.28} stroke="#E9E4FF" strokeDasharray="4 4" />
        <line x1="8" y1={height * 0.62} x2={width - 8} y2={height * 0.62} stroke="#E9E4FF" strokeDasharray="4 4" />

        <path d={areaPath} fill={`url(#area-${uid})`} />
        <path
          d={linePath}
          fill="none"
          stroke={`url(#stroke-${uid})`}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {coords.map((c, idx) => (
          <circle
            key={idx}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 4.5 : 2.5}
            fill={idx === coords.length - 1 ? '#10B981' : '#FFFFFF'}
            stroke={idx === coords.length - 1 ? '#FFFFFF' : '#14B8A6'}
            strokeWidth="2"
          />
        ))}
        <circle cx={last.x} cy={last.y} r="8" fill="#10B981" fillOpacity="0.18" />
      </svg>

      {labels?.length > 0 && (
        <div className="mt-1 flex justify-between px-1.5 text-[10px] font-semibold text-[#68628A]">
          {labels.map((lbl, idx) => (
            <span key={idx}>{lbl}</span>
          ))}
        </div>
      )}
    </div>
  )
}
