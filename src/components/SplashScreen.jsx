import React, { useEffect, useRef, useState } from 'react'
import { DogeCoin3D, DogeCoinMini } from './artwork/DogeCoinArt'

const FLOATING_COINS = [
  { top: '19%', left: '16%', size: 'h-7 w-7', delay: '0s' },
  { top: '24%', left: '78%', size: 'h-6 w-6', delay: '0.5s' },
  { top: '44%', left: '11%', size: 'h-5 w-5', delay: '1.1s' },
  { top: '41%', left: '84%', size: 'h-8 w-8', delay: '0.3s' },
  { top: '61%', left: '18%', size: 'h-6 w-6', delay: '1.4s' },
  { top: '59%', left: '79%', size: 'h-5 w-5', delay: '0.8s' },
]

const SPLASH_DURATION_MS = 2700
const EXIT_FADE_MS = 300

export function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [exiting, setExiting] = useState(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    let isCancelled = false
    let intervalId = null
    let exitTimerId = null
    const startTime = Date.now()

    const updateProgress = () => {
      if (isCancelled) return

      const elapsed = Date.now() - startTime
      const pct = Math.min(100, Math.round((elapsed / SPLASH_DURATION_MS) * 100))
      setProgress(pct)

      if (elapsed >= SPLASH_DURATION_MS) {
        if (intervalId !== null) {
          clearInterval(intervalId)
          intervalId = null
        }
        setProgress(100)
        setExiting(true)
        exitTimerId = setTimeout(() => {
          if (!isCancelled) {
            onCompleteRef.current?.()
          }
        }, EXIT_FADE_MS)
      }
    }

    intervalId = setInterval(updateProgress, 40)

    return () => {
      isCancelled = true
      if (intervalId !== null) clearInterval(intervalId)
      if (exitTimerId !== null) clearTimeout(exitTimerId)
    }
  }, [])

  return (
    <div
      data-testid="splash-screen"
      className={`fintech-canvas fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-12 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Soft Orbital Rings */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        viewBox="0 0 400 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="200" cy="340" r="145" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle
          cx="200"
          cy="340"
          r="195"
          stroke="#A78BFA"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
        <circle cx="200" cy="340" r="255" stroke="#14B8A6" strokeOpacity="0.2" strokeWidth="1.2" />
      </svg>

      {/* Floating Golden Dogecoin Coins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_COINS.map((c, idx) => (
          <div
            key={idx}
            className="animate-float-particle absolute drop-shadow-md"
            style={{ top: c.top, left: c.left, animationDelay: c.delay }}
          >
            <DogeCoinMini className={c.size} />
          </div>
        ))}
      </div>

      {/* Top Tag */}
      <div className="relative z-10 pt-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-[11px] font-bold tracking-wider uppercase text-[#68628A] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
          Telegram Mini App Ready
        </span>
      </div>

      {/* Center Hero Coin + Branding + Horizontal Yellow-to-Gold Progress Bar */}
      <div className="relative z-10 flex w-full max-w-[300px] flex-col items-center text-center">
        <div className="relative mb-7 flex items-center justify-center">
          <div className="absolute h-44 w-44 rounded-full bg-white/70 blur-xl" />
          <div className="animate-pulse-ring absolute h-44 w-44 rounded-full border-2 border-[#14B8A6]/35" />
          <div className="animate-coin-spin relative">
            <DogeCoin3D className="h-36 w-36 drop-shadow-[0_18px_32px_rgba(93,64,210,0.22)]" showRing />
          </div>
        </div>

        <div className="animate-splash-up w-full">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#181433]">
            DOGE <span className="text-[#6D4AFF]">RUSH</span>
          </h1>
          <p className="mt-2 inline-block rounded-full bg-white/75 px-4 py-1 text-xs font-bold tracking-[0.2em] uppercase text-[#14B8A6]">
            Mine • Play • Earn
          </p>

          {/* Horizontal Dogecoin Yellow-to-Gold Progress Bar */}
          <div className="mt-7 w-full">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-bold tracking-wide text-[#68628A]">
                Loading Assets
              </span>
              <span className="tabular-nums text-xs font-extrabold text-[#181433]">
                {progress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Loading DOGE RUSH"
              className="h-3 w-full overflow-hidden rounded-full bg-white/90 p-0.5 shadow-[0_6px_18px_rgba(74,55,148,0.12)]"
            >
              <div
                className="relative h-full overflow-hidden rounded-full transition-[width] duration-75 ease-out"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #FFE066 0%, #F5C542 50%, #E9A82C 100%)',
                }}
              >
                <div className="absolute inset-0 animate-pulse bg-white/25" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Loading Caption */}
      <div className="relative z-10 pb-4 text-center">
        <p className="animate-pulse text-xs font-semibold text-[#68628A]">
          Preparing your mining experience...
        </p>
      </div>
    </div>
  )
}
