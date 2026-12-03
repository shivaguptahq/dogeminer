import React from 'react'

/**
 * Custom Virtual Coin (VC) Emblem — Distinct emerald-violet token SVG.
 * Intentionally distinct from Dogecoin gold coin artwork.
 */
export function VirtualCoinIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="vcCoinRim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="vcCoinFace" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#vcCoinRim)" />
      <circle cx="32" cy="32" r="23.5" fill="url(#vcCoinFace)" stroke="#ECFDF5" strokeWidth="2" />
      <path
        d="M23 24L30 41H34L41 24"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="17.5" r="2.2" fill="#FFFFFF" />
      <circle cx="19" cy="32" r="1.6" fill="#A7F3D0" />
      <circle cx="45" cy="32" r="1.6" fill="#A7F3D0" />
    </svg>
  )
}

/**
 * Custom Upgrade Trigger Hardware Chip + Upward Arrow SVG for Home Screen.
 */
export function UpgradeTriggerIcon({ className = 'w-8 h-8' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="upgChipBg" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Chip pins */}
      <g stroke="#6D4AFF" strokeWidth="3.2" strokeLinecap="round">
        <line x1="22" y1="6" x2="22" y2="12" />
        <line x1="32" y1="6" x2="32" y2="12" />
        <line x1="42" y1="6" x2="42" y2="12" />
        <line x1="22" y1="52" x2="22" y2="58" />
        <line x1="32" y1="52" x2="32" y2="58" />
        <line x1="42" y1="52" x2="42" y2="58" />
        <line x1="6" y1="22" x2="12" y2="22" />
        <line x1="6" y1="32" x2="12" y2="32" />
        <line x1="6" y1="42" x2="12" y2="42" />
        <line x1="52" y1="22" x2="58" y2="22" />
        <line x1="52" y1="32" x2="58" y2="32" />
        <line x1="52" y1="42" x2="58" y2="42" />
      </g>
      <rect x="12" y="12" width="40" height="40" rx="11" fill="url(#upgChipBg)" />
      <rect x="16" y="16" width="32" height="32" rx="8" fill="#181433" fillOpacity="0.22" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* Upward Upgrade Arrow */}
      <path
        d="M32 21L41 30H35.5V43H28.5V30H23L32 21Z"
        fill="#34D399"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GpuSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="17" width="52" height="30" rx="6" fill="#312E81" />
      <rect x="9" y="20" width="46" height="24" rx="4" fill="#4338CA" />
      {/* Dual cooling fans */}
      <circle cx="22" cy="32" r="9.5" fill="#1E1B4B" stroke="#A5B4FC" strokeWidth="1.6" />
      <circle cx="22" cy="32" r="3" fill="#6D4AFF" />
      <path d="M22 23.5V29M22 35V40.5M13.5 32H19M25 32H30.5" stroke="#C7D2FE" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="42" cy="32" r="9.5" fill="#1E1B4B" stroke="#A5B4FC" strokeWidth="1.6" />
      <circle cx="42" cy="32" r="3" fill="#14B8A6" />
      <path d="M42 23.5V29M42 35V40.5M33.5 32H39M45 32H50.5" stroke="#99F6E4" strokeWidth="1.6" strokeLinecap="round" />
      {/* PCIe connector pins */}
      <rect x="16" y="47" width="24" height="4" rx="1" fill="#F59E0B" />
      <rect x="44" y="47" width="8" height="4" rx="1" fill="#F59E0B" />
      {/* Top RGB power rail */}
      <rect x="14" y="14" width="36" height="3.5" rx="1.75" fill="#34D399" />
    </svg>
  )
}

export function RamSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Top RGB Heatspreader */}
      <rect x="7" y="17" width="50" height="5" rx="2.5" fill="#38BDF8" />
      <rect x="8" y="21" width="48" height="22" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.6" />
      {/* Memory ICs */}
      {[13, 22, 31, 40].map((x) => (
        <rect key={x} x={x} y="25" width="7" height="12" rx="1.5" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.2" />
      ))}
      <rect x="12" y="43" width="18" height="4" rx="1" fill="#FBBF24" />
      <rect x="34" y="43" width="18" height="4" rx="1" fill="#FBBF24" />
    </svg>
  )
}

export function CpuSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round">
        <line x1="20" y1="8" x2="20" y2="14" />
        <line x1="28" y1="8" x2="28" y2="14" />
        <line x1="36" y1="8" x2="36" y2="14" />
        <line x1="44" y1="8" x2="44" y2="14" />
        <line x1="20" y1="50" x2="20" y2="56" />
        <line x1="28" y1="50" x2="28" y2="56" />
        <line x1="36" y1="50" x2="36" y2="56" />
        <line x1="44" y1="50" x2="44" y2="56" />
        <line x1="8" y1="20" x2="14" y2="20" />
        <line x1="8" y1="28" x2="14" y2="28" />
        <line x1="8" y1="36" x2="14" y2="36" />
        <line x1="8" y1="44" x2="14" y2="44" />
        <line x1="50" y1="20" x2="56" y2="20" />
        <line x1="50" y1="28" x2="56" y2="28" />
        <line x1="50" y1="36" x2="56" y2="36" />
        <line x1="50" y1="44" x2="56" y2="44" />
      </g>
      <rect x="13" y="13" width="38" height="38" rx="6" fill="#1D4ED8" />
      <rect x="18" y="18" width="28" height="28" rx="4" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.5" />
      <rect x="24" y="24" width="16" height="16" rx="3" fill="#2563EB" />
      <circle cx="32" cy="32" r="3.5" fill="#34D399" />
    </svg>
  )
}

export function SsdSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="19" width="44" height="26" rx="4" fill="#065F46" />
      <rect x="14" y="23" width="32" height="18" rx="3" fill="#047857" stroke="#6EE7B7" strokeWidth="1.4" />
      <rect x="18" y="26" width="11" height="12" rx="2" fill="#10B981" />
      <rect x="32" y="26" width="10" height="5" rx="1" fill="#A7F3D0" />
      <rect x="32" y="33" width="10" height="5" rx="1" fill="#6EE7B7" />
      {/* M.2 Edge pins */}
      <rect x="52" y="24" width="5" height="6" rx="1" fill="#FBBF24" />
      <rect x="52" y="34" width="5" height="6" rx="1" fill="#FBBF24" />
      <circle cx="13" cy="32" r="2" fill="#FDE68A" />
    </svg>
  )
}

export function PsuSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="14" width="44" height="36" rx="6" fill="#334155" />
      <rect x="14" y="18" width="36" height="28" rx="4" fill="#1E293B" />
      {/* Fan grill */}
      <circle cx="28" cy="32" r="10" fill="#0F172A" stroke="#FBBF24" strokeWidth="1.8" />
      <circle cx="28" cy="32" r="5" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      {/* High-voltage lightning bolt */}
      <path d="M44 21L38.5 31H43.5L40 41L48 29.5H43L44 21Z" fill="#FBBF24" />
      {/* Modular socket pins */}
      <rect x="15" y="42" width="12" height="3" rx="1" fill="#34D399" />
    </svg>
  )
}

export function CoolingSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="11" y="11" width="42" height="42" rx="10" fill="#0E7490" />
      <circle cx="32" cy="32" r="16" fill="#083344" stroke="#22D3EE" strokeWidth="2" />
      {/* Curved fan blades */}
      <path
        d="M32 32C32 23 39 19 42 23C45 27 39 32 32 32ZM32 32C41 32 45 39 41 42C37 45 32 39 32 32ZM32 32C32 41 25 45 22 41C19 37 25 32 32 32ZM32 32C23 32 19 25 23 22C27 19 32 25 32 32Z"
        fill="#67E8F9"
      />
      <circle cx="32" cy="32" r="4.5" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="1.8" />
      {/* Corner screws */}
      <circle cx="17" cy="17" r="2" fill="#A5F3FC" />
      <circle cx="47" cy="17" r="2" fill="#A5F3FC" />
      <circle cx="17" cy="47" r="2" fill="#A5F3FC" />
      <circle cx="47" cy="47" r="2" fill="#A5F3FC" />
    </svg>
  )
}

export function MotherboardSvg({ className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="10" width="44" height="44" rx="6" fill="#4C1D95" />
      <rect x="13" y="13" width="38" height="38" rx="4" fill="#5B21B6" stroke="#A78BFA" strokeWidth="1.4" />
      {/* CPU Socket */}
      <rect x="19" y="18" width="14" height="14" rx="2.5" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="1.5" />
      <rect x="23" y="22" width="6" height="6" rx="1" fill="#6D4AFF" />
      {/* RAM Slots */}
      <rect x="37" y="17" width="3" height="15" rx="1" fill="#34D399" />
      <rect x="42" y="17" width="3" height="15" rx="1" fill="#34D399" />
      {/* PCIe Slots */}
      <rect x="18" y="37" width="24" height="3.2" rx="1" fill="#FBBF24" />
      <rect x="18" y="43" width="18" height="3.2" rx="1" fill="#FBBF24" />
      {/* Heatsink chip */}
      <rect x="39" y="38" width="8" height="8" rx="1.5" fill="#A78BFA" />
    </svg>
  )
}

export function HardwareArtRenderer({ id, className = 'w-12 h-12' }) {
  switch (id) {
    case 'gpu':
      return <GpuSvg className={className} />
    case 'ram':
      return <RamSvg className={className} />
    case 'cpu':
      return <CpuSvg className={className} />
    case 'ssd':
      return <SsdSvg className={className} />
    case 'psu':
      return <PsuSvg className={className} />
    case 'cooling':
      return <CoolingSvg className={className} />
    case 'motherboard':
      return <MotherboardSvg className={className} />
    default:
      return <GpuSvg className={className} />
  }
}
