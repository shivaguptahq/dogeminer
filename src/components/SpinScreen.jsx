import React, { useEffect, useRef, useState } from 'react'
import { useDogeRush } from '../context/useDogeRush'
import { SpinWheelBadgeIcon } from './artwork/DogeCoinArt'
import { SpinWheel } from './SpinWheel'
import { SPIN_SEGMENTS, selectWeightedSpinSegment } from '../constants/spinSegments'
import { RewardModal } from './RewardModal'
import { triggerHaptic } from '../services/telegramBridge'

export function SpinScreen() {
  const {
    availableSpins,
    consumeSpin,
    applySpinResult,
  } = useDogeRush()

  const [rotation, setRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [wonReward, setWonReward] = useState(null)

  const spinLockRef = useRef(false)
  const claimLockRef = useRef(false)
  const spinTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        clearTimeout(spinTimerRef.current)
      }
    }
  }, [])

  const handleSpin = () => {
    if (spinLockRef.current || isSpinning || availableSpins <= 0 || wonReward) return

    const consumed = consumeSpin()
    if (!consumed) return

    spinLockRef.current = true
    claimLockRef.current = false
    triggerHaptic('medium')
    setIsSpinning(true)

    const selectedSegment = selectWeightedSpinSegment(SPIN_SEGMENTS)
    const targetIndex = SPIN_SEGMENTS.findIndex((s) => s.id === selectedSegment.id)

    const jitter = Math.random() * 20 - 10
    const currentMod = ((rotation % 360) + 360) % 360
    const targetMod = (360 - targetIndex * 45 + jitter + 360) % 360
    const delta = (targetMod - currentMod + 360) % 360
    const nextRotation = rotation + 5 * 360 + delta

    setRotation(nextRotation)

    spinTimerRef.current = setTimeout(() => {
      spinTimerRef.current = null
      setIsSpinning(false)
      setWonReward(selectedSegment)
    }, 4450)
  }

  const handleClaim = () => {
    if (!wonReward || claimLockRef.current) return
    claimLockRef.current = true
    applySpinResult(wonReward)
    setWonReward(null)
    spinLockRef.current = false
  }

  return (
    <div className="font-game flex min-h-[calc(100dvh-7.5rem)] w-full flex-col items-center justify-between overflow-x-hidden py-2">
      {/* Top-Right Custom Spin Wheel Icon + Remaining Count Only */}
      <div className="flex w-full items-center justify-end pr-1 pt-1">
        <div
          data-testid="daily-spins-badge"
          aria-label={`Remaining spins: ${availableSpins}`}
          className="inline-flex items-center gap-2 select-none"
        >
          <SpinWheelBadgeIcon className="h-10 w-10 drop-shadow-sm" />
          <span
            key={availableSpins}
            data-testid="remaining-spins-count"
            className="animate-count-pop tabular-nums font-game text-[26px] font-black leading-none text-[#181433]"
          >
            {availableSpins}
          </span>
        </div>
      </div>

      {/* Preserved Spin Wheel Directly on Screen (No Outer Card/Box) */}
      <div className="my-auto flex w-full items-center justify-center py-2">
        <SpinWheel
          rotation={rotation}
          isSpinning={isSpinning}
          availableSpins={availableSpins}
          onSpin={handleSpin}
        />
      </div>

      {/* Prominent SPIN NOW Button Directly Below the Wheel */}
      <div className="w-full pb-2">
        <button
          type="button"
          data-testid="spin-now-btn"
          onClick={handleSpin}
          disabled={isSpinning || availableSpins <= 0 || Boolean(wonReward)}
          className={`font-game min-h-[56px] w-full rounded-2xl text-base font-black tracking-wider uppercase transition active:translate-y-[2px] ${
            isSpinning || availableSpins <= 0 || Boolean(wonReward)
              ? 'cursor-not-allowed bg-[#DDD6FE] text-[#68628A]'
              : 'fintech-mint-grad text-white shadow-[0_6px_0_#0D9488,0_14px_24px_-6px_rgba(20,184,166,0.48)] active:shadow-[0_2px_0_#0D9488]'
          }`}
        >
          {isSpinning
            ? 'SPINNING...'
            : availableSpins > 0
              ? 'SPIN NOW'
              : 'NO SPINS LEFT'}
        </button>
      </div>

      <RewardModal reward={wonReward} onClaim={handleClaim} />
    </div>
  )
}
