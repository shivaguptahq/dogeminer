import React from 'react'
import { SPIN_SEGMENTS } from '../constants/spinSegments'

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function createSlicePath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, endAngle)
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y} Z`
}

export function SpinWheel({ rotation, isSpinning, availableSpins, onSpin }) {
  const cx = 160
  const cy = 160
  const wheelRadius = 132

  return (
    <div className="relative mx-auto flex w-full max-w-[330px] flex-col items-center justify-center py-2 select-none">
      {/* Top Golden & White Pointer */}
      <div className="relative z-20 -mb-4 flex flex-col items-center drop-shadow-md">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path
            d="M18 33L6 10C4.6 7.3 6.5 4 9.5 4H26.5C29.5 4 31.4 7.3 30 10L18 33Z"
            fill="#F5C542"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <circle cx="18" cy="11" r="3.5" fill="#181433" />
        </svg>
      </div>

      {/* Wheel Container */}
      <div className="relative aspect-square w-full max-w-[312px]">
        {/* Crisp White & Gold Outer Bezel */}
        <svg viewBox="0 0 320 320" className="pointer-events-none absolute inset-0 h-full w-full">
          <circle cx="160" cy="160" r="154" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="3" />
          <circle cx="160" cy="160" r="144" fill="#F4F1FF" stroke="#E9D5FF" strokeWidth="1.5" />
          {Array.from({ length: 16 }).map((_, idx) => {
            const angle = idx * 22.5
            const pt = polarToCartesian(160, 160, 148, angle)
            return (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r={idx % 2 === 0 ? 3.5 : 2.3}
                fill={idx % 2 === 0 ? '#F5C542' : '#14B8A6'}
                opacity={isSpinning ? (idx % 2 === 0 ? 1 : 0.65) : 0.9}
              />
            )
          })}
        </svg>

        {/* Rotating 8-Segment SVG Wheel */}
        <div
          className="h-full w-full"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? 'transform 4.4s cubic-bezier(0.12, 0.82, 0.14, 1)'
              : 'none',
          }}
        >
          <svg viewBox="0 0 320 320" className="h-full w-full" aria-label="Lucky Spin Wheel">
            {SPIN_SEGMENTS.map((seg, i) => {
              const centerDeg = i * 45 - 90
              const startDeg = centerDeg - 22.5
              const endDeg = centerDeg + 22.5
              const path = createSlicePath(cx, cy, wheelRadius, startDeg, endDeg)
              const labelPos = polarToCartesian(cx, cy, 92, centerDeg)
              const textRotate = centerDeg + 90

              return (
                <g key={seg.id}>
                  <path d={path} fill={seg.bg} stroke="#FFFFFF" strokeWidth="2.6" />
                  <g transform={`translate(${labelPos.x}, ${labelPos.y}) rotate(${textRotate})`}>
                    <text
                      x="0"
                      y="-4"
                      textAnchor="middle"
                      fill={seg.text}
                      fontSize="15"
                      fontWeight="900"
                      fontFamily="Nunito, Plus Jakarta Sans, sans-serif"
                    >
                      {seg.shortTop}
                    </text>
                    <text
                      x="0"
                      y="11"
                      textAnchor="middle"
                      fill={seg.text}
                      fillOpacity="0.92"
                      fontSize="9.5"
                      fontWeight="800"
                      letterSpacing="0.7"
                      fontFamily="Nunito, Plus Jakarta Sans, sans-serif"
                    >
                      {seg.shortSub}
                    </text>
                  </g>
                </g>
              )
            })}

            <circle cx={cx} cy={cy} r="44" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="3" />
          </svg>
        </div>

        {/* Center Golden SPIN Trigger */}
        <button
          type="button"
          onClick={onSpin}
          disabled={isSpinning || availableSpins <= 0}
          className={`font-game absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-white shadow-lg transition active:scale-95 ${
            isSpinning || availableSpins <= 0
              ? 'cursor-not-allowed bg-[#EDE9FE] text-[#68628A]'
              : 'bg-gradient-to-br from-[#F5C542] to-[#F59E0B] text-[#181433] hover:brightness-105'
          }`}
          aria-label="Spin wheel center button"
        >
          <span className="text-[13px] font-black tracking-wider uppercase">
            {isSpinning ? '...' : 'SPIN'}
          </span>
          <span className="text-[9.5px] font-extrabold opacity-80">Ð HUB</span>
        </button>
      </div>
    </div>
  )
}
