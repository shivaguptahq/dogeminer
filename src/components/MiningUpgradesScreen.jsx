import React, { useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CheckCircle2, Cpu, Sparkles, AlertCircle, Coins } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import {
  HARDWARE_COMPONENTS,
  MAX_HARDWARE_LEVEL,
  getComponentStats,
  getUpgradeCost,
} from '../config/hardwareConfig'
import { HardwareArtRenderer, VirtualCoinIcon } from './artwork/HardwareArtwork'

export function MiningUpgradesScreen({ onBack }) {
  const {
    virtualCoinBalance,
    hardwareUpgradeLevels,
    rigStats,
    purchaseHardwareUpgrade,
  } = useDogeRush()

  const [feedbackById, setFeedbackById] = useState({})
  const upgradeLockRef = useRef(false)

  const handleUpgrade = (compId) => {
    if (upgradeLockRef.current) return
    upgradeLockRef.current = true

    const res = purchaseHardwareUpgrade(compId)
    if (res.ok) {
      setFeedbackById({
        [compId]: { type: 'success', text: `Upgraded to Level ${res.newLevel}!` },
      })
    } else {
      setFeedbackById({
        [compId]: { type: 'error', text: res.error || 'Not enough Virtual Coins!' },
      })
    }

    setTimeout(() => {
      upgradeLockRef.current = false
    }, 180)
  }

  return (
    <div data-testid="mining-upgrades-screen" className="font-game space-y-4 pb-8 pt-2">
      {/* Top Navigation & Virtual Coin Balance */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="upgrades-back-btn"
          onClick={onBack}
          className="fintech-card inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-3.5 text-xs font-extrabold text-[#181433] transition active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 text-[#2563EB]" />
          Back
        </button>

        <div
          data-testid="vc-balance-pill"
          className="fintech-card inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#10B981]/25 bg-white px-3.5 py-1.5"
        >
          <VirtualCoinIcon className="h-6 w-6 shrink-0" />
          <div className="text-right leading-tight">
            <p className="text-[9px] font-extrabold tracking-wider uppercase text-[#68628A]">
              Virtual Coins
            </p>
            <p
              data-testid="vc-balance-value"
              className="tabular-nums text-sm font-black text-[#059669]"
            >
              {virtualCoinBalance.toLocaleString('en-US')} VC
            </p>
          </div>
        </div>
      </header>

      {/* Main Heading, Overall Unlimited Level, Rig Metrics & DOGE Earnings */}
      <section className="rounded-[26px] bg-[#2563EB] p-4 text-white shadow-[0_12px_28px_-12px_rgba(37,99,235,0.55)]">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-xl font-black tracking-tight uppercase">
            Mining Upgrade
          </h1>
          <span
            data-testid="overall-rig-level"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-black"
          >
            <Cpu className="h-3.5 w-3.5 text-[#34D399]" />
            Level {rigStats.totalLevel}
          </span>
        </div>

        {/* Dynamic Rig Performance Metrics */}
        <div className="mt-3.5 grid grid-cols-3 divide-x divide-white/20 rounded-2xl bg-[#1D4ED8] py-2.5 text-center">
          <div className="px-1">
            <p className="text-[9px] font-bold tracking-wider uppercase text-blue-200">
              Rig Power
            </p>
            <p
              data-testid="upgrades-rig-hashrate"
              className="tabular-nums mt-0.5 text-xs font-black text-white"
            >
              {rigStats.baseHashrateMHs.toLocaleString('en-US')} MH/s
            </p>
          </div>
          <div className="px-1">
            <p className="text-[9px] font-bold tracking-wider uppercase text-blue-200">
              Rig Bonus
            </p>
            <p
              data-testid="upgrades-rig-bonus"
              className="tabular-nums mt-0.5 text-xs font-black text-[#6EE7B7]"
            >
              +{rigStats.bonusHashrate.toLocaleString('en-US')} MH/s
            </p>
          </div>
          <div className="px-1">
            <p className="text-[9px] font-bold tracking-wider uppercase text-blue-200">
              Efficiency
            </p>
            <p
              data-testid="upgrades-rig-efficiency"
              className="tabular-nums mt-0.5 text-xs font-black text-[#FDE047]"
            >
              {rigStats.efficiencyPct}%
            </p>
          </div>
        </div>

        {/* Dynamic DOGE Earnings Rate & 4-Hour Session Estimate */}
        <div
          data-testid="upgrades-doge-earnings"
          className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl bg-white/12 px-3.5 py-2.5"
        >
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 shrink-0 text-[#FDE047]" />
            <div>
              <p className="text-[9px] font-bold tracking-wider uppercase text-blue-200">
                DOGE Earnings
              </p>
              <p
                data-testid="upgrades-daily-doge"
                className="tabular-nums text-xs font-black text-white"
              >
                {rigStats.dailyDogeEarnings.toFixed(2)} DOGE / day
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[9px] font-bold tracking-wider uppercase text-blue-200">
              Per 4-Hour Session
            </p>
            <p
              data-testid="upgrades-session-doge"
              className="tabular-nums text-xs font-black text-[#6EE7B7]"
            >
              {rigStats.sessionDogeEarnings.toFixed(4)} DOGE
            </p>
          </div>
        </div>
      </section>

      {/* Open Layout Hardware Sections (No Individual Enclosing Boxes/Borders) */}
      <section className="divide-y divide-[#C4B5FD]/55" aria-label="Hardware Components">
        {HARDWARE_COMPONENTS.map((comp) => {
          const level = hardwareUpgradeLevels[comp.id] ?? 0
          const isMax = level >= MAX_HARDWARE_LEVEL
          const cost = getUpgradeCost(comp.id, level)
          const currentStats = getComponentStats(comp.id, level)
          const nextStats = !isMax ? getComponentStats(comp.id, level + 1) : null
          const nextHashGain = nextStats ? nextStats.hashrateBonus - currentStats.hashrateBonus : 0
          const canAfford = cost !== null && virtualCoinBalance >= cost
          const feedback = feedbackById[comp.id]

          return (
            <article
              key={comp.id}
              data-testid={`upgrade-card-${comp.id}`}
              className="py-4 first:pt-1"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl ${comp.accentBg}`}
                >
                  <HardwareArtRenderer id={comp.id} className="h-11 w-11" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-black text-[#181433]">
                        {comp.name}
                      </h2>
                      <p className="truncate text-[11px] font-bold text-[#68628A]">
                        {comp.fullName}
                      </p>
                    </div>

                    <span
                      data-testid={`upgrade-level-${comp.id}`}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                        isMax
                          ? 'bg-[#D1FAE5] text-[#059669]'
                          : `${comp.accentBg} ${comp.accentText}`
                      }`}
                    >
                      Level {level}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] font-medium leading-snug text-[#68628A]">
                    {comp.description}
                  </p>
                </div>
              </div>

              {/* Current & Next Level Specifications (Clean Open Columns) */}
              <div className="mt-3 grid grid-cols-2 gap-3 pl-1 text-[11px]">
                <div>
                  <p className="text-[9px] font-extrabold uppercase text-[#68628A]">Current</p>
                  <p
                    data-testid={`upgrade-spec-${comp.id}`}
                    className="font-extrabold text-[#181433]"
                  >
                    {currentStats.label}
                  </p>
                  <p className="text-[10px] font-bold text-[#059669]">
                    +{currentStats.hashrateBonus} MH/s
                  </p>
                </div>

                <div className="border-l border-[#C4B5FD]/55 pl-3">
                  <p className="text-[9px] font-extrabold uppercase text-[#68628A]">
                    {isMax ? 'Tier Status' : `Level ${level + 1}`}
                  </p>
                  {isMax ? (
                    <>
                      <p className="font-extrabold text-[#059669]">Peak Tuned</p>
                      <p className="text-[10px] font-bold text-[#68628A]">Maximum tier active</p>
                    </>
                  ) : (
                    <>
                      <p
                        data-testid={`upgrade-next-spec-${comp.id}`}
                        className="font-extrabold text-[#2563EB]"
                      >
                        {nextStats.label}
                      </p>
                      <p className="text-[10px] font-bold text-[#059669]">
                        +{nextHashGain} MH/s boost
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Inline Success / Insufficient Funds Feedback */}
              {feedback && (
                <div
                  data-testid={`upgrade-feedback-${comp.id}`}
                  className={`mt-2.5 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold ${
                    feedback.type === 'success'
                      ? 'bg-[#D1FAE5] text-[#059669]'
                      : 'bg-[#FEE2E2] text-[#DC2626]'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Upgrade Price & Action Button */}
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <VirtualCoinIcon className="h-5 w-5 shrink-0" />
                  {isMax ? (
                    <span className="text-xs font-black uppercase text-[#059669]">
                      Maxed Out
                    </span>
                  ) : (
                    <span
                      data-testid={`upgrade-cost-${comp.id}`}
                      className="tabular-nums text-sm font-black text-[#181433]"
                    >
                      {cost.toLocaleString('en-US')} VC
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  data-testid={`upgrade-btn-${comp.id}`}
                  disabled={isMax}
                  onClick={() => handleUpgrade(comp.id)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-black tracking-wide uppercase transition ${
                    isMax
                      ? 'cursor-not-allowed bg-[#D1FAE5] text-[#059669]'
                      : canAfford
                        ? 'fintech-mint-grad text-white shadow-[0_4px_0_#0D9488] active:translate-y-[1px]'
                        : 'bg-[#EDE9FE] text-[#68628A] hover:bg-[#E4DDFF]'
                  }`}
                >
                  {isMax ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      MAX LEVEL
                    </>
                  ) : (
                    <>
                      UPGRADE
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
