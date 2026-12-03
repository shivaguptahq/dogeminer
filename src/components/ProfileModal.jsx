import React from 'react'
import { X, ShieldCheck, Bell, CheckCheck, Sparkles, Cpu, Smartphone } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import { DogeCoinMini } from './artwork/DogeCoinArt'

export function ProfileModal({ mode, onClose }) {
  const {
    tgInfo,
    balance,
    lifetimeEarned,
    effectivePowerMHs,
    notifications,
    markAllNotificationsRead,
  } = useDogeRush()

  if (!mode) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#181433]/35 p-3 backdrop-blur-[3px] sm:items-center"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-[420px] rounded-[28px] bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {mode === 'notifications' ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#6D4AFF]">
                <Bell className="h-4 w-4" />
              </div>
            ) : (
              <DogeCoinMini className="h-9 w-9" />
            )}
            <div>
              <h3 className="font-display text-base font-extrabold text-[#181433]">
                {mode === 'notifications' ? 'Activity Alerts' : 'Miner Profile'}
              </h3>
              <p className="text-xs text-[#68628A]">
                {mode === 'notifications'
                  ? 'Real-time simulated mining & reward updates'
                  : 'Telegram Mini App Account Preview'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F1FF] text-[#68628A] hover:text-[#181433]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'notifications' ? (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6D4AFF] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            </div>
            <div className="max-h-72 space-y-2.5 overflow-y-auto no-scrollbar">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-3.5 ${
                    n.unread
                      ? 'border-[#C4B5FD] bg-[#F4F1FF]'
                      : 'border-[#EDE9FE] bg-[#FAFAFF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#181433]">{n.title}</p>
                    <span className="shrink-0 text-[11px] font-medium text-[#68628A]">{n.time}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#68628A]">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl bg-[#F4F1FF] p-4">
              <div className="fintech-mint-grad flex h-12 w-12 items-center justify-center rounded-2xl font-display text-lg font-extrabold text-white shadow-sm">
                {tgInfo.user.firstName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-display text-base font-extrabold text-[#181433]">
                    {tgInfo.user.firstName} {tgInfo.user.lastName}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                    <ShieldCheck className="h-3 w-3" />
                    Online
                  </span>
                </div>
                <p className="text-xs font-medium text-[#68628A]">@{tgInfo.user.username}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#6D4AFF]">
                  <Sparkles className="h-3 w-3" />
                  {tgInfo.user.tier}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-[#F4F1FF] p-3">
                <p className="text-[11px] font-medium text-[#68628A]">Total Balance</p>
                <p className="tabular-nums mt-0.5 font-display text-base font-extrabold text-[#181433]">
                  {balance.toFixed(2)} DOGE
                </p>
              </div>
              <div className="rounded-2xl bg-[#CCFBF1]/60 p-3">
                <p className="text-[11px] font-medium text-[#0F766E]">Lifetime Earned</p>
                <p className="tabular-nums mt-0.5 font-display text-base font-extrabold text-[#0F766E]">
                  {lifetimeEarned.toFixed(2)} DOGE
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#EDE9FE] bg-white p-3.5 text-xs text-[#68628A]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Cpu className="h-3.5 w-3.5 text-[#6D4AFF]" />
                  Simulated Rig Hashrate
                </span>
                <span className="font-bold text-[#181433]">{effectivePowerMHs} MH/s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Smartphone className="h-3.5 w-3.5 text-[#14B8A6]" />
                  Runtime Environment
                </span>
                <span className="font-bold text-[#181433]">
                  {tgInfo.isTelegram ? 'Telegram WebApp' : 'Mobile Web Preview'}
                </span>
              </div>
            </div>

            <p className="rounded-2xl bg-[#FEF3C7]/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#78350F]">
              <strong>Simulation Mode:</strong> Mining balances and arcade rewards are simulated
              locally for this prototype and do not perform real proof-of-work mining.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
