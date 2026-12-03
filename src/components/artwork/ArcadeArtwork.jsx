import React from 'react'

/**
 * Light-Fintech Hand Illustrations for Rock Paper Scissors
 */
export function RpsHandIllustration({ choice, className = 'w-14 h-14', active = false }) {
  const stroke = active ? '#6D4AFF' : '#4C466D'
  const fillCircle = active ? '#EDE9FE' : '#F4F1FF'
  const accent = active ? '#14B8A6' : '#8B5CF6'

  if (choice === 'rock') {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-label="Rock">
        <circle cx="40" cy="40" r="34" fill={fillCircle} stroke={stroke} strokeWidth="1.8" strokeOpacity="0.35" />
        <path
          d="M25 46V35C25 31.7 27.7 29 31 29H49C52.3 29 55 31.7 55 35V47C55 53.6 49.6 59 43 59H35C29.5 59 25 54.5 25 49V46Z"
          fill="#FFFFFF"
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M31 29V39M39 29V39M47 29V39" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M26 42H41C43.2 42 45 43.8 45 46C45 48.2 43.2 50 41 50H32"
          stroke={accent}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (choice === 'paper') {
    return (
      <svg viewBox="0 0 80 80" fill="none" className={className} aria-label="Paper">
        <circle cx="40" cy="40" r="34" fill={fillCircle} stroke={stroke} strokeWidth="1.8" strokeOpacity="0.35" />
        <path
          d="M28 45V25C28 23.3 29.3 22 31 22C32.7 22 34 23.3 34 25V37M34 37V21C34 19.3 35.3 18 37 18C38.7 18 40 19.3 40 21V37M40 37V22C40 20.3 41.3 19 43 19C44.7 19 46 20.3 46 22V38M46 38V27C46 25.3 47.3 24 49 24C50.7 24 52 25.3 52 27V46C52 53.7 46.2 59 39 59H36C30.5 59 26 54.5 26 49V43C26 41.3 27.3 40 29 40"
          fill="#FFFFFF"
          stroke={stroke}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M23 44L28 39" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-label="Scissors">
      <circle cx="40" cy="40" r="34" fill={fillCircle} stroke={stroke} strokeWidth="1.8" strokeOpacity="0.35" />
      <path
        d="M34 39L28 21C27.5 19.4 28.4 17.7 30 17.2C31.6 16.7 33.3 17.6 33.8 19.2L39.5 36.5M39.5 36.5L45.5 19.2C46.1 17.6 47.8 16.8 49.4 17.4C51 18 51.8 19.7 51.2 21.3L45.5 39.5"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 40H48C51.3 40 54 42.7 54 46V48C54 54.1 49.1 59 43 59H36C30.5 59 26 54.5 26 49V43C26 41.3 27.3 40 29 40Z"
        fill="#FFFFFF"
        stroke={stroke}
        strokeWidth="2.3"
      />
      <path d="M35 45H46" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function RpsHeroArt({ className = 'w-24 h-24' }) {
  return (
    <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
      <circle cx="55" cy="55" r="46" fill="#FEF3C7" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.5" />
      <rect x="18" y="38" width="24" height="27" rx="9" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.2" />
      <path d="M25 38V47M31 38V47M37 38V47" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M58 29L49 53H57L52 79L66 51H57L58 29Z" fill="#6D4AFF" />
      <path d="M72 34L86 48M86 34L72 48" stroke="#10B981" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="72" cy="64" r="6.5" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.2" />
      <circle cx="87" cy="64" r="6.5" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.2" />
    </svg>
  )
}

export function TicTacToeHeroArt({ className = 'w-24 h-24' }) {
  return (
    <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
      <rect x="14" y="14" width="82" height="82" rx="22" fill="#EDE9FE" stroke="#8B5CF6" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M42 24V86M68 24V86M24 42H86M24 68H86" stroke="#C4B5FD" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M27 27L37 37M37 27L27 37" stroke="#6D4AFF" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M50 50L60 60M60 50L50 60" stroke="#6D4AFF" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M73 73L83 83M83 73L73 83" stroke="#6D4AFF" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="78" cy="32" r="5.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.8" />
      <circle cx="32" cy="78" r="5.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.8" />
      <path d="M23 23L87 87" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  )
}

export function SnakeHeroArt({ className = 'w-24 h-24' }) {
  return (
    <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
      <rect x="12" y="14" width="86" height="82" rx="22" fill="#CCFBF1" stroke="#14B8A6" strokeOpacity="0.4" strokeWidth="1.5" />
      <path d="M34 22V88M55 22V88M76 22V88M20 38H90M20 55H90M20 72H90" stroke="#99F6E4" strokeWidth="1.2" />
      <path
        d="M26 72H48C53 72 55 69 55 64V48C55 43 58 40 63 40H74"
        stroke="#0D9488"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 72H48C53 72 55 69 55 64V48C55 43 58 40 63 40H74"
        stroke="#5EEAD4"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="3 8"
      />
      <rect x="66" y="33" width="15" height="14" rx="5" fill="#6D4AFF" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="77" cy="38" r="1.5" fill="#FFFFFF" />
      <circle cx="77" cy="42.5" r="1.5" fill="#FFFFFF" />
      <circle cx="81" cy="68" r="9.5" fill="#F5C542" stroke="#FFFFFF" strokeWidth="1.6" />
      <path d="M78.5 63.5H81.5C83.5 63.5 84.8 65.2 84.8 68C84.8 70.8 83.5 72.5 81.5 72.5H78.5V63.5Z" fill="#FFFFFF" />
    </svg>
  )
}

/**
 * Custom Crypto Quiz Illustration (Royal Blue, Mint & Dogecoin Gold)
 */
export function CryptoQuizHeroArt({ className = 'w-24 h-24' }) {
  return (
    <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
      <circle cx="55" cy="55" r="46" fill="#DBEAFE" stroke="#2563EB" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M26 36L42 26M84 36L68 26M26 74L42 84" stroke="#60A5FA" strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="24" cy="36" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="86" cy="36" r="5" fill="#F5C542" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="24" cy="74" r="5" fill="#6D4AFF" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="33" y="25" width="44" height="58" rx="14" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.2" />
      <circle cx="55" cy="48" r="13" fill="#2563EB" />
      <path
        d="M51 44.5C51 42.3 52.8 40.8 55.1 40.8C57.4 40.8 59 42.1 59 44.1C59 45.7 58 46.6 56.6 47.4C55.4 48.1 55 48.7 55 49.9V50.8"
        stroke="#F5C542"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="55" cy="54.5" r="1.7" fill="#F5C542" />
      <rect x="42" y="66" width="26" height="4" rx="2" fill="#10B981" />
      <rect x="46" y="73" width="18" height="3.5" rx="1.75" fill="#93C5FD" />
    </svg>
  )
}
