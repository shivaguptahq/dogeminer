import React, { useEffect, useRef, useState } from 'react'
import { Bell, Gauge, Timer, Pickaxe } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import { DogeCoin3D, DogeRushLogo } from './artwork/DogeCoinArt'
import { MiningVisualization } from './MiningVisualization'

function formatCountdown(seconds) {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':')
}

export function HomeScreen({ onOpenModal, onOpenUpgrades }) {
  const {
    tgInfo,
    balance,
    miningStatus,
    elapsedSeconds,
    remainingSeconds,
    sessionDurationSeconds,
    sessionDogeEstimate,
    sessionMined,
    effectiveMiningSpeed,
    speedBoostPercent = 0,
    effectivePowerMHs,
    startMiningSession,
    unreadCount,
  } = useDogeRush()

  // Visual-only smooth dynamic hashrate fluctuation (±20-30% around effectivePowerMHs at irregular intervals)
  const [displayPowerMHs, setDisplayPowerMHs] = useState(effectivePowerMHs)
  const targetPowerRef = useRef(effectivePowerMHs)

  useEffect(() => {
    if (miningStatus !== 'active') {
      targetPowerRef.current = effectivePowerMHs
      return undefined
    }

    let timeoutId = null
    let cancelled = false

    const scheduleNextFluctuation = () => {
      // Irregular natural intervals between 950ms and 2450ms
      const delayMs = 950 + Math.floor(Math.random() * 1500)
      timeoutId = setTimeout(() => {
        if (cancelled) return
        // Fluctuate between ~72% and ~128% of current base/boosted hashrate (approx ±20-30%)
        const factor = 0.72 + Math.random() * 0.56
        targetPowerRef.current = Math.round(effectivePowerMHs * factor)
        scheduleNextFluctuation()
      }, delayMs)
    }

    // Initial slight offset so active mining shows organic activity promptly
    const initialFactor = 0.78 + Math.random() * 0.44
    targetPowerRef.current = Math.round(effectivePowerMHs * initialFactor)
    scheduleNextFluctuation()

    const smoothInterval = setInterval(() => {
      setDisplayPowerMHs((prev) => {
        const target = targetPowerRef.current
        if (prev === target) return prev
        const diff = target - prev
        const step = Math.abs(diff) <= 1 ? diff : Math.round(diff * 0.25) || Math.sign(diff)
        return prev + step
      })
    }, 90)

    return () => {
      cancelled = true
      if (timeoutId !== null) clearTimeout(timeoutId)
      clearInterval(smoothInterval)
    }
  }, [miningStatus, effectivePowerMHs])

  const shownPowerMHs = miningStatus === 'active' ? displayPowerMHs : effectivePowerMHs

  // 7 decimal places make real-time 0.05 DOGE/hr (0.00001389 DOGE/s) progress visibly smooth
  const formattedBalance = balance.toLocaleString('en-US', {
    minimumFractionDigits: 7,
    maximumFractionDigits: 7,
  })
  const usdValue = (balance * 0.168).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return (
    <div className="font-game flex h-full w-full flex-col overflow-hidden">
      {/* 1. Header — DOGE MINER branding only */}
      <header className="flex shrink-0 items-center justify-between px-4 pb-2.5 pt-0.5">
        <DogeRushLogo titleLead="DOGE" titleAccent="MINER" subtitle={null} useGameFont />

        <div className="flex items-center gap-2">
          <span className="hidden xs:inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#059669] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            Online
          </span>

          <button
            type="button"
            onClick={() => onOpenModal('notifications')}
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#68628A] shadow-sm transition hover:text-[#6D4AFF]"
            aria-label="Open notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2.5 w-2.5 rounded-full bg-[#14B8A6] ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('profile')}
            className="font-game fintech-mint-grad flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-black text-white shadow-sm transition hover:opacity-95"
            aria-label="Open profile"
          >
            {tgInfo.user.firstName.slice(0, 1).toUpperCase()}
          </button>
        </div>
      </header>

      {/* 2. Full-Width Solid Royal Blue Balance Section */}
      <section
        data-testid="home-balance-section"
        className="w-full shrink-0 bg-[#1E40AF] px-4 py-4 text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span
                data-testid="live-doge-balance"
                className="tabular-nums font-game text-[24px] font-black leading-none tracking-tight text-white transition-all duration-75 sm:text-[27px]"
              >
                {formattedBalance}
              </span>
              <span className="font-game text-xs font-black tracking-wide text-[#F5C542] sm:text-sm">
                DOGE
              </span>
            </div>
            <p
              data-testid="usd-approx-value"
              className="tabular-nums font-game mt-1.5 text-sm font-extrabold text-blue-100"
            >
              ≈ ${usdValue}
            </p>
          </div>

          <DogeCoin3D className="h-14 w-14 shrink-0 drop-shadow-lg sm:h-16 sm:w-16" />
        </div>

        {/* Three Compact Statistics in Exact Order: 1. Speed, 2. Duration/Countdown, 3. Live DOGE Mined */}
        <div className="mt-3 grid grid-cols-3 divide-x divide-white/15 rounded-2xl bg-white/12 py-2">
          {/* FIRST: SPEED */}
          <div className="px-1.5 text-center">
            <p className="inline-flex items-center justify-center gap-1 text-[9.5px] font-bold tracking-wider uppercase text-blue-100/90">
              <Gauge className="h-3 w-3 text-[#93C5FD]" />
              Speed
            </p>
            <p
              data-testid="stat-speed"
              className="tabular-nums font-game mt-0.5 text-[13px] font-black text-white sm:text-[15px]"
            >
              {shownPowerMHs} MH/s
            </p>
            <p className="text-[9.5px] font-bold text-blue-200/85">
              {effectiveMiningSpeed.toFixed(3)} Ð/h
            </p>
          </div>

          {/* SECOND: DURATION / COUNTDOWN */}
          <div className="px-1.5 text-center">
            <p className="inline-flex items-center justify-center gap-1 text-[9.5px] font-bold tracking-wider uppercase text-blue-100/90">
              <Timer className="h-3 w-3 text-[#F5C542]" />
              Countdown
            </p>
            <p
              data-testid="time-remaining"
              className={`tabular-nums font-game mt-0.5 text-[13px] font-black sm:text-[15px] ${
                miningStatus === 'completed' ? 'text-[#FCA5A5]' : 'text-white'
              }`}
            >
              {formatCountdown(remainingSeconds)}
            </p>
            <p className="text-[9.5px] font-bold text-blue-200/85">remaining</p>
          </div>

          {/* THIRD: LIVE DOGE MINED */}
          <div className="px-1.5 text-center">
            <p className="inline-flex items-center justify-center gap-1 text-[9.5px] font-bold tracking-wider uppercase text-blue-100/90">
              <Pickaxe className="h-3 w-3 text-[#4ADE80]" />
              DOGE Mined
            </p>
            <p
              data-testid="stat-live-mined"
              className="tabular-nums font-game mt-0.5 text-[13px] font-black text-[#4ADE80] transition-all duration-75 sm:text-[15px]"
            >
              +{sessionMined.toFixed(6)}
            </p>
            <p className="text-[9.5px] font-bold text-blue-200/85">Session</p>
          </div>
        </div>
      </section>

      {/* Subtle Thin Horizontal Divider */}
      <div
        data-testid="home-section-divider"
        className="h-px w-full shrink-0 bg-[#C7D2FE]/70"
      />

      {/* 3. Full-Width Interactive Mining Visualization Section (No Box/Card) */}
      <section
        data-testid="home-mining-section"
        className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center px-4 py-2"
      >
        <MiningVisualization
          miningStatus={miningStatus}
          elapsedSeconds={elapsedSeconds}
          sessionDurationSeconds={sessionDurationSeconds}
          sessionDogeEstimate={sessionDogeEstimate}
          sessionMined={sessionMined}
          speedBoostPercent={speedBoostPercent}
          onStartSession={startMiningSession}
          onOpenUpgrades={onOpenUpgrades}
        />
      </section>
    </div>
  )
}
