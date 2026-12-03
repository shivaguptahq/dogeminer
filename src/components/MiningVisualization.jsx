import React from 'react'
import { DogeCoinMini } from './artwork/DogeCoinArt'
import { UpgradeTriggerIcon } from './artwork/HardwareArtwork'

const COIN_STREAM = [
  { delay: '0s', offset: '-26px', size: 'h-5 w-5' },
  { delay: '0.45s', offset: '22px', size: 'h-4 w-4' },
  { delay: '0.9s', offset: '-6px', size: 'h-6 w-6' },
  { delay: '1.35s', offset: '-32px', size: 'h-4 w-4' },
  { delay: '1.8s', offset: '14px', size: 'h-5 w-5' },
]

export function MiningVisualization({
  miningStatus, // 'idle' | 'active' | 'completed'
  elapsedSeconds = 0,
  sessionDurationSeconds = 14400,
  sessionDogeEstimate = 0.0833,
  sessionMined = 0,
  speedBoostPercent = 0,
  onStartSession,
  onOpenUpgrades,
}) {
  const isActive = miningStatus === 'active'
  const isCompleted = miningStatus === 'completed'
  const isIdle = miningStatus === 'idle'

  const sessionPct =
    sessionDurationSeconds > 0
      ? Math.min(100, (elapsedSeconds / sessionDurationSeconds) * 100)
      : 0

  const ringRadius = 112
  const ringCircumference = 2 * Math.PI * ringRadius
  const dashOffset = ringCircumference - (sessionPct / 100) * ringCircumference

  return (
    <div className="font-game relative flex w-full flex-1 flex-col items-center justify-center select-none">
      {/* Top-Left Subtle Hardware Upgrades Icon (No Container or Label) */}
      <button
        type="button"
        data-testid="open-upgrades-btn"
        onClick={onOpenUpgrades}
        aria-label="Open Mining Upgrade"
        className="absolute left-1 top-1 z-20 cursor-pointer bg-transparent p-0 opacity-80 transition hover:opacity-100 active:scale-95 focus:outline-none"
      >
        <UpgradeTriggerIcon className="h-8 w-8" />
      </button>

      {/* Primary Interactive Mining Circle */}
      <button
        type="button"
        onClick={onStartSession}
        data-testid="mining-circle-trigger"
        aria-label={
          isIdle
            ? 'Tap to start mining'
            : isCompleted
              ? 'Session completed, tap to start new session'
              : 'Mining session active'
        }
        className={`group relative flex items-center justify-center rounded-full transition-transform duration-200 focus:outline-none ${
          isActive ? 'cursor-default' : 'cursor-pointer active:scale-[0.97]'
        }`}
        style={{
          width: 'clamp(198px, 29vh, 246px)',
          height: 'clamp(198px, 29vh, 246px)',
        }}
      >
        {/* Outer SVG Circular Session Progress & Smooth Rotating Telemetry */}
        <svg viewBox="0 0 264 264" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="rigArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6D4AFF" />
              <stop offset="50%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Subtle Rotating Orbital Dash Ring when Active */}
          <g className={isActive ? 'animate-rotor-slow' : ''}>
            <circle
              cx="132"
              cy="132"
              r="122"
              fill="none"
              stroke={isCompleted ? '#FCA5A5' : isActive ? '#99F6E4' : '#DDD6FE'}
              strokeWidth="1.8"
              strokeDasharray="4 8"
            />
          </g>

          {/* Track Ring */}
          <circle
            cx="132"
            cy="132"
            r={ringRadius}
            fill="none"
            stroke={isCompleted ? '#FEE2E2' : '#EDE9FE'}
            strokeWidth="7.5"
          />

          {/* Session Progress Ring (Red when Completed, Mint-Turquoise Gradient when Active) */}
          <circle
            cx="132"
            cy="132"
            r={ringRadius}
            fill="none"
            stroke={
              isCompleted
                ? '#EF4444'
                : isActive
                  ? 'url(#rigArcGrad)'
                  : '#C4B5FD'
            }
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={isCompleted ? 0 : dashOffset}
            transform="rotate(-90 132 132)"
            className="transition-[stroke-dashoffset,stroke] duration-300 ease-linear"
          />

          {/* Inner Radial Disc */}
          <circle
            cx="132"
            cy="132"
            r="96"
            fill={isCompleted ? '#FEF2F2' : '#F6F4FF'}
            stroke={isCompleted ? '#FECACA' : '#E4DDFE'}
            strokeWidth="1.5"
          />
        </svg>

        {/* Continuous Smooth Coin-Generation Stream when Active */}
        {isActive && (
          <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center">
            {COIN_STREAM.map((coin, i) => (
              <div
                key={i}
                className="animate-coin-rise absolute"
                style={{
                  animationDelay: coin.delay,
                  marginLeft: coin.offset,
                }}
              >
                <DogeCoinMini className={`${coin.size} drop-shadow-sm`} />
              </div>
            ))}
          </div>
        )}

        {/* Light-Fintech Illustrated Doge Mining Machine */}
        <svg
          viewBox="0 0 200 200"
          fill="none"
          className={`relative z-10 h-[68%] w-[68%] transition-opacity duration-300 ${
            isIdle || isCompleted ? 'opacity-45' : 'opacity-100'
          }`}
          aria-hidden="true"
        >
          <path
            d="M42 152L56 138H144L158 152C160 154 158.6 158 155.5 158H44.5C41.4 158 40 154 42 152Z"
            fill={isCompleted ? '#FECACA' : '#DDD6FE'}
            stroke={isCompleted ? '#FCA5A5' : '#C4B5FD'}
            strokeWidth="1.6"
          />
          <rect
            x="64"
            y="145"
            width="72"
            height="5"
            rx="2.5"
            fill={isCompleted ? '#EF4444' : isActive ? '#14B8A6' : '#A78BFA'}
            fillOpacity="0.65"
          />

          <path d="M52 138V92C52 84 58 78 66 78H74" stroke="#DDD6FE" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M148 138V92C148 84 142 78 134 78H126" stroke="#DDD6FE" strokeWidth="5.5" strokeLinecap="round" />
          {isActive && (
            <>
              <path
                d="M52 138V92C52 84 58 78 66 78H74"
                stroke="#6D4AFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-flow-dash"
              />
              <path
                d="M148 138V92C148 84 142 78 134 78H126"
                stroke="#14B8A6"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-flow-dash"
              />
            </>
          )}

          <path
            d="M84 42H116L110 56H90L84 42Z"
            fill="#FFFFFF"
            stroke={isCompleted ? '#EF4444' : isActive ? '#14B8A6' : '#C4B5FD'}
            strokeWidth="1.8"
          />
          <rect
            x="92"
            y="34"
            width="16"
            height="8"
            rx="3"
            fill={isCompleted ? '#EF4444' : isActive ? '#F5C542' : '#C4B5FD'}
          />

          <rect
            x="62"
            y="56"
            width="76"
            height="84"
            rx="18"
            fill="#FFFFFF"
            stroke={isCompleted ? '#EF4444' : isActive ? '#14B8A6' : '#D4CCF8'}
            strokeWidth="2.2"
          />

          <rect x="55" y="72" width="7" height="10" rx="2.5" fill={isCompleted ? '#FCA5A5' : '#A7F3D0'} />
          <rect x="55" y="88" width="7" height="10" rx="2.5" fill={isCompleted ? '#FCA5A5' : '#99F6E4'} />
          <rect x="55" y="104" width="7" height="10" rx="2.5" fill="#DDD6FE" />
          <rect x="138" y="72" width="7" height="10" rx="2.5" fill={isCompleted ? '#FCA5A5' : '#A7F3D0'} />
          <rect x="138" y="88" width="7" height="10" rx="2.5" fill={isCompleted ? '#FCA5A5' : '#99F6E4'} />
          <rect x="138" y="104" width="7" height="10" rx="2.5" fill="#DDD6FE" />

          <circle cx="100" cy="96" r="28" fill="#F4F1FF" stroke="#DDD6FE" strokeWidth="2" />
          <g
            className={
              isActive
                ? Number(speedBoostPercent) > 0
                  ? 'animate-rotor-fast'
                  : 'animate-rotor-slow'
                : ''
            }
          >
            <circle
              cx="100"
              cy="96"
              r="23"
              stroke={isCompleted ? '#EF4444' : '#14B8A6'}
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeDasharray="5 5"
            />
            <path
              d="M100 72L104 86H96L100 72ZM100 120L96 106H104L100 120ZM76 96L90 92V100L76 96ZM124 96L110 100V92L124 96Z"
              fill={isCompleted ? '#EF4444' : isActive ? '#14B8A6' : '#C4B5FD'}
            />
          </g>

          <circle
            cx="100"
            cy="96"
            r="14.5"
            fill={isCompleted ? '#EF4444' : isActive ? '#F5C542' : '#DDD6FE'}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d="M95.5 89.5H100.3C104.2 89.5 106.5 92 106.5 96C106.5 100 104.2 102.5 100.3 102.5H95.5V89.5ZM98.2 92V100H100.1C102.4 100 103.6 98.4 103.6 96C103.6 93.6 102.4 92 100.1 92H98.2Z"
            fill="#FFFFFF"
          />
          <rect x="93.5" y="94.8" width="6.5" height="2.2" rx="1" fill="#FFFFFF" />

          <circle cx="76" cy="128" r="2.5" fill={isCompleted ? '#EF4444' : isActive ? '#10B981' : '#A5B4FC'} />
          <circle cx="85" cy="128" r="2.5" fill={isCompleted ? '#EF4444' : isActive ? '#F5C542' : '#C4B5FD'} />
          <rect x="96" y="126" width="28" height="4" rx="2" fill="#EDE9FE" />
          <rect
            x="96"
            y="126"
            width={isCompleted ? '28' : isActive ? '22' : '8'}
            height="4"
            rx="2"
            fill={isCompleted ? '#EF4444' : isActive ? '#10B981' : '#A5B4FC'}
          />
        </svg>

        {/* Centered Interactive Prompts for Idle & Completed States */}
        {isIdle && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <div className="rounded-2xl bg-white/92 px-4 py-2.5 shadow-md ring-1 ring-[#6D4AFF]/20 backdrop-blur-xs transition-transform group-hover:scale-105">
              <p className="font-game text-xs font-black tracking-wider uppercase text-[#181433]">
                TAP TO START MINING
              </p>
              <p className="mt-0.5 text-[10px] font-bold text-[#6D4AFF]">
                4-Hour Session • {Number(sessionDogeEstimate).toFixed(4)} DOGE
              </p>
            </div>
          </div>
        )}

        {isCompleted && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <div className="rounded-2xl bg-[#FEF2F2]/95 px-4 py-2.5 shadow-md ring-1 ring-[#EF4444]/40 backdrop-blur-xs transition-transform group-hover:scale-105">
              <p className="font-game text-xs font-black tracking-wider uppercase text-[#DC2626]">
                SESSION COMPLETED
              </p>
              <p className="mt-0.5 text-[10px] font-bold text-[#991B1B]">
                Tap to start new session
              </p>
            </div>
          </div>
        )}
      </button>

      {/* Compact Live Session Yield Readout Below Circle */}
      <div className="mt-2 flex items-center gap-4 rounded-2xl bg-[#F4F1FF] px-4 py-1.5 text-center">
        <div>
          <span className="block text-[9.5px] font-bold tracking-wider uppercase text-[#68628A]">
            Session Earned
          </span>
          <span
            className={`tabular-nums font-game text-xs font-black ${
              isCompleted ? 'text-[#DC2626]' : 'text-[#059669]'
            }`}
          >
            +{sessionMined.toFixed(5)} DOGE
          </span>
        </div>
        <div className="h-5 w-px bg-[#DDD6FE]" />
        <div>
          <span className="block text-[9.5px] font-bold tracking-wider uppercase text-[#68628A]">
            Progress
          </span>
          <span
            className={`tabular-nums font-game text-xs font-black ${
              isCompleted ? 'text-[#DC2626]' : 'text-[#181433]'
            }`}
          >
            {isCompleted ? '100.0%' : `${sessionPct.toFixed(1)}%`}
          </span>
        </div>
      </div>
    </div>
  )
}
