import React from 'react'
import { Pickaxe, Disc3, Gamepad2, Wallet } from 'lucide-react'
import { triggerHaptic } from '../services/telegramBridge'

function LeaderboardTrophyIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 4H17V9C17 11.8 14.8 14 12 14C9.2 14 7 11.8 7 9V4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M7 5.5H4.8C4.1 5.5 3.5 6.1 3.5 6.8V7.8C3.5 9.4 4.8 10.7 6.4 10.7H7.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M17 5.5H19.2C19.9 5.5 20.5 6.1 20.5 6.8V7.8C20.5 9.4 19.2 10.7 17.6 10.7H16.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d="M12 14V18M8.5 20H15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME', Icon: Pickaxe },
  { id: 'spin', label: 'SPIN', Icon: Disc3 },
  { id: 'leaderboard', label: 'RANKS', ariaLabel: 'Leaderboard', Icon: LeaderboardTrophyIcon },
  { id: 'games', label: 'GAMES', Icon: Gamepad2 },
  { id: 'wallet', label: 'WALLET', Icon: Wallet },
]

export function BottomNavigation({ activeTab, onChange, availableSpins }) {
  const handleSelect = (id) => {
    if (id !== activeTab) {
      triggerHaptic('light')
      onChange(id)
    }
  }

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[440px] -translate-x-1/2 rounded-t-[28px] border-t border-white bg-white/95 px-2 pt-2 shadow-[0_-12px_30px_rgba(74,55,148,0.1)] backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 gap-0.5">
        {NAV_ITEMS.map(({ id, label, ariaLabel, Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              data-testid={`nav-${id}`}
              aria-label={ariaLabel || label}
              onClick={() => handleSelect(id)}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl transition ${
                isActive ? 'text-[#6D4AFF]' : 'text-[#68628A] hover:text-[#181433]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <span className="fintech-mint-grad absolute top-0 h-1 w-8 rounded-full" />
              )}

              <div className="relative">
                <Icon className={`h-5 w-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                {id === 'spin' && availableSpins > 0 && (
                  <span className="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#14B8A6] px-1 text-[9px] font-extrabold text-white">
                    {availableSpins}
                  </span>
                )}
              </div>

              <span className="font-game text-[9.5px] font-extrabold tracking-wide">
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
