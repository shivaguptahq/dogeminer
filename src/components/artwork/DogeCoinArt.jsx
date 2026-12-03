import React, { useId } from 'react'

/**
 * Light-Fintech 3D Golden Dogecoin Coin SVG
 */
export function DogeCoin3D({ className = 'w-20 h-20', showRing = false }) {
  const uid = useId().replace(/:/g, '')
  const rimGrad = `rim-${uid}`
  const faceGrad = `face-${uid}`
  const innerBevel = `bevel-${uid}`
  const shineGrad = `shine-${uid}`

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Dogecoin Golden Emblem"
    >
      <defs>
        <linearGradient id={rimGrad} x1="16" y1="12" x2="144" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="38%" stopColor="#F5C542" />
          <stop offset="80%" stopColor="#E59819" />
          <stop offset="100%" stopColor="#B86E08" />
        </linearGradient>
        <radialGradient id={faceGrad} cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="42%" stopColor="#F8CA48" />
          <stop offset="85%" stopColor="#EAA020" />
          <stop offset="100%" stopColor="#CC7E0D" />
        </radialGradient>
        <linearGradient id={innerBevel} x1="30" y1="30" x2="130" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B56D08" />
          <stop offset="50%" stopColor="#FFE082" />
          <stop offset="100%" stopColor="#9A5905" />
        </linearGradient>
        <linearGradient id={shineGrad} x1="25" y1="20" x2="115" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {showRing && (
        <circle
          cx="80"
          cy="80"
          r="76"
          stroke="#6D4AFF"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
      )}

      <circle cx="80" cy="84" r="64" fill="#B67009" fillOpacity="0.45" />
      <circle cx="80" cy="80" r="65" fill={`url(#${rimGrad})`} />

      <circle
        cx="80"
        cy="80"
        r="61.5"
        stroke="#FFF6CA"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeDasharray="2 4.5"
      />

      <circle cx="80" cy="80" r="55" fill={`url(#${faceGrad})`} stroke={`url(#${innerBevel})`} strokeWidth="2.5" />

      <path
        d="M57 52L65 40L73 49C77.5 48 82.5 48 87 49L95 40L103 52C107.5 57.5 110 64 110 72C110 90 97 104 80 104C63 104 50 90 50 72C50 64 52.5 57.5 57 52Z"
        fill="#A46409"
        fillOpacity="0.18"
      />

      <g transform="translate(80 80)">
        <path
          d="M-16 -24H1.5C15.5 -24 24.5 -14.5 24.5 0C24.5 14.5 15.5 24 1.5 24H-16V-24ZM-5.5 -15V15H1C9.5 15 14 9.5 14 0C14 -9.5 9.5 -15 1 -15H-5.5Z"
          fill="#965604"
          fillOpacity="0.32"
          transform="translate(1.5, 2)"
        />
        <rect x="-22" y="-3" width="23" height="7" rx="2.5" fill="#965604" fillOpacity="0.32" transform="translate(1.5, 2)" />
        <path
          d="M-16 -24H1.5C15.5 -24 24.5 -14.5 24.5 0C24.5 14.5 15.5 24 1.5 24H-16V-24ZM-5.5 -15V15H1C9.5 15 14 9.5 14 0C14 -9.5 9.5 -15 1 -15H-5.5Z"
          fill="#FFFFFF"
        />
        <rect x="-22" y="-3.5" width="24" height="7" rx="2.5" fill="#FFFFFF" />
      </g>

      <path
        d="M33 65C39 42 60 28 84 29C99 29.5 112 36 120 46C106 37 86 35 67 42C51 48 40 58 33 65Z"
        fill={`url(#${shineGrad})`}
      />
    </svg>
  )
}

export function DogeCoinMini({ className = 'w-5 h-5' }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`mini-${uid}`} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE893" />
          <stop offset="55%" stopColor="#F5C542" />
          <stop offset="100%" stopColor="#DF8B14" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill={`url(#mini-${uid})`} stroke="#C57B0C" strokeWidth="1" />
      <circle cx="16" cy="16" r="11.5" stroke="#FFF8DB" strokeOpacity="0.65" strokeWidth="1" />
      <path
        d="M12.5 10H16.6C20.2 10 22.5 12.4 22.5 16C22.5 19.6 20.2 22 16.6 22H12.5V10ZM15 12.2V19.8H16.5C18.6 19.8 19.8 18.4 19.8 16C19.8 13.6 18.6 12.2 16.5 12.2H15Z"
        fill="#FFFFFF"
      />
      <rect x="10.5" y="14.9" width="6.5" height="2.2" rx="1" fill="#FFFFFF" />
    </svg>
  )
}

export function DogeCoinStack({ className = 'w-24 h-20' }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <circle cx="62" cy="48" r="42" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="62" cy="48" r="32" stroke="#A7F3D0" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4" />

      <g transform="translate(14, 24)">
        <ellipse cx="26" cy="46" rx="22" ry="8" fill="#B8730B" />
        <ellipse cx="26" cy="42" rx="22" ry="8" fill="#E9A82C" />
        <ellipse cx="26" cy="36" rx="22" ry="8" fill="#C97E10" />
        <ellipse cx="26" cy="32" rx="22" ry="8" fill="#F5C542" />
        <ellipse cx="26" cy="26" rx="22" ry="8" fill="#D48814" />
        <ellipse cx="26" cy="22" rx="22" ry="8" fill="#FFE07D" stroke="#FFFFFF" strokeWidth="1.2" />
      </g>

      <g transform="translate(46, 16)">
        <circle cx="32" cy="36" r="28" fill="#BA720A" fillOpacity="0.4" />
        <circle cx="30" cy="34" r="28" fill="#F5C542" stroke="#FFFFFF" strokeWidth="2.2" />
        <circle cx="30" cy="34" r="22" fill="#E9A82C" stroke="#FFF4C2" strokeWidth="1.4" />
        <path
          d="M23 23H31C37.5 23 41.5 27.3 41.5 34C41.5 40.7 37.5 45 31 45H23V23ZM27.5 27V41H30.8C34.5 41 36.8 38.4 36.8 34C36.8 29.6 34.5 27 30.8 27H27.5Z"
          fill="#FFFFFF"
        />
        <rect x="20" y="32.2" width="11" height="3.4" rx="1.2" fill="#FFFFFF" />
      </g>
    </svg>
  )
}

export function DogeRushLogo({
  compact = false,
  titleLead = 'DOGE',
  titleAccent = 'RUSH',
  subtitle = 'Mine • Play • Earn',
  useGameFont = false,
}) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-white shadow-sm">
        <DogeCoinMini className={compact ? 'w-6 h-6' : 'w-7 h-7'} />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-[#E9E4FF]" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${
            useGameFont ? 'font-game text-[17px] font-black' : 'font-display text-[15px] font-extrabold'
          } tracking-tight text-[#181433]`}
        >
          {titleLead} <span className="text-[#6D4AFF]">{titleAccent}</span>
        </span>
        {!compact && subtitle && (
          <span className="mt-0.5 text-[10px] font-semibold tracking-wider uppercase text-[#68628A]">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Playful Custom Lucky Spinning-Wheel SVG Icon for Spin Counter
 */
export function SpinWheelBadgeIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Top Pointer */}
      <path d="M24 9L20.5 2.5H27.5L24 9Z" fill="#F5C542" stroke="#181433" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Outer Golden Rim */}
      <circle cx="24" cy="25" r="19.5" fill="#FFFFFF" stroke="#F5C542" strokeWidth="2.4" />
      {/* 6 Colorful Wheel Segments */}
      <path d="M24 25L24 8.5A16.5 16.5 0 0 1 38.3 16.75Z" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M24 25L38.3 16.75A16.5 16.5 0 0 1 38.3 33.25Z" fill="#F5C542" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M24 25L38.3 33.25A16.5 16.5 0 0 1 24 41.5Z" fill="#6D4AFF" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M24 25L24 41.5A16.5 16.5 0 0 1 9.7 33.25Z" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M24 25L9.7 33.25A16.5 16.5 0 0 1 9.7 16.75Z" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M24 25L9.7 16.75A16.5 16.5 0 0 1 24 8.5Z" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="1.2" />
      {/* Center Hub */}
      <circle cx="24" cy="25" r="5.5" fill="#F5C542" stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="24" cy="25" r="2" fill="#181433" />
    </svg>
  )
}
