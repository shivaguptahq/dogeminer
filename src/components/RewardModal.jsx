import React from 'react'
import { Sparkles, RotateCcw } from 'lucide-react'
import { VirtualCoinIcon } from './artwork/HardwareArtwork'

export function RewardModal({ reward, onClaim }) {
  if (!reward) return null

  const isTryAgain = reward.kind === 'none'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181433]/35 px-4 backdrop-blur-[3px]"
      onClick={onClaim}
    >
      <div
        className="font-game animate-modal-pop relative w-full max-w-[380px] overflow-hidden rounded-[32px] bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Mint & Lavender Top Halo */}
        <svg
          className="pointer-events-none absolute inset-x-0 top-0 h-36 w-full opacity-55"
          viewBox="0 0 380 140"
          fill="none"
        >
          <circle cx="190" cy="10" r="130" stroke="#DDD6FE" strokeWidth="1.5" />
          <circle cx="190" cy="10" r="96" stroke="#99F6E4" strokeWidth="1.5" strokeDasharray="5 5" />
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-4 flex items-center justify-center">
            <div className="animate-pulse-ring absolute h-28 w-28 rounded-full border-2 border-[#14B8A6]/35" />
            <VirtualCoinIcon className="h-24 w-24 drop-shadow-md" />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-extrabold tracking-wider uppercase ${
              isTryAgain
                ? 'bg-[#EDE9FE] text-[#68628A]'
                : 'bg-[#D1FAE5] text-[#059669]'
            }`}
          >
            {isTryAgain ? <RotateCcw className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
            {isTryAgain ? 'SO CLOSE!' : 'CONGRATULATIONS!'}
          </span>

          <h3 className="font-game mt-3 text-2xl font-black tracking-tight text-[#181433] uppercase">
            {reward.label}
          </h3>

          <p className="mt-1.5 text-sm font-bold text-[#68628A]">
            {isTryAgain
              ? 'No reward this spin. Try your luck again!'
              : 'Virtual Coins ready to upgrade your mining rig!'}
          </p>

          <button
            type="button"
            onClick={onClaim}
            className={`font-game mt-6 min-h-[52px] w-full rounded-2xl text-sm font-black tracking-wider uppercase transition active:translate-y-[1px] ${
              isTryAgain
                ? 'bg-[#EDE9FE] text-[#181433]'
                : 'fintech-mint-grad text-white shadow-[0_5px_0_#0D9488,0_10px_22px_-6px_rgba(20,184,166,0.5)]'
            }`}
          >
            {isTryAgain ? 'CLOSE' : 'CLAIM REWARD'}
          </button>
        </div>
      </div>
    </div>
  )
}
