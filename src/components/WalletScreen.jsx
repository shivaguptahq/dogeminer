import React, { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import { TransactionHistory } from './TransactionHistory'
import { WithdrawalScreen } from './WithdrawalScreen'

const DOGE_USD_REFERENCE = 0.168

export function WalletScreen() {
  const {
    availableBalance,
    pendingWithdrawalAmount,
    transactions,
  } = useDogeRush()

  const [showWithdraw, setShowWithdraw] = useState(false)

  if (showWithdraw) {
    return <WithdrawalScreen onBack={() => setShowWithdraw(false)} />
  }

  const usdEstimate = availableBalance * DOGE_USD_REFERENCE

  return (
    <div data-testid="wallet-screen" className="font-game space-y-4 pb-6 pt-1">
      {/* Solid Royal Blue Available Balance Card */}
      <section
        data-testid="wallet-balance-card"
        className="rounded-[28px] bg-[#1E40AF] p-5 text-white shadow-[0_14px_30px_-8px_rgba(30,64,175,0.45)]"
      >
        <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-blue-100">
          Available Balance
        </p>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span
            data-testid="wallet-available-balance"
            className="tabular-nums font-game text-[34px] font-black leading-none text-white"
          >
            {availableBalance.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
          <span className="font-game text-base font-black text-[#F5C542]">DOGE</span>
        </div>

        <p className="tabular-nums mt-2 text-sm font-bold text-blue-100">
          ≈ ${usdEstimate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
        </p>

        {pendingWithdrawalAmount > 0 && (
          <p className="mt-2.5 text-xs font-bold text-blue-100/90">
            Pending Reserved: {pendingWithdrawalAmount.toFixed(2)} DOGE
          </p>
        )}
      </section>

      {/* Royal Blue Withdraw Button */}
      <button
        type="button"
        data-testid="wallet-withdraw-btn"
        onClick={() => setShowWithdraw(true)}
        className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] font-game text-sm font-black tracking-wide uppercase text-white shadow-[0_6px_0_#1D4ED8,0_12px_24px_-6px_rgba(37,99,235,0.45)] transition hover:bg-[#1D4ED8] active:translate-y-[2px] active:shadow-[0_2px_0_#1D4ED8]"
      >
        <ArrowUpRight className="h-5 w-5" />
        Withdraw
      </button>

      {/* Clean Earnings History */}
      <TransactionHistory transactions={transactions} />
    </div>
  )
}
