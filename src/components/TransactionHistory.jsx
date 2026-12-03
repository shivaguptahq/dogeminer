import React from 'react'

export function TransactionHistory({ transactions }) {
  return (
    <section data-testid="earnings-history-section" className="font-game space-y-2.5 pt-1">
      <h2 className="px-1 text-base font-black text-[#181433]">Earnings History</h2>

      {transactions.length === 0 ? (
        <p className="px-1 py-6 text-center text-sm font-bold text-[#68628A]">
          No earnings recorded yet.
        </p>
      ) : (
        <div className="divide-y divide-[#D6CFF7]/80">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              data-testid="earnings-history-row"
              className="flex items-center justify-between gap-3 px-1 py-3.5"
            >
              <span className="truncate text-[15px] font-extrabold text-[#181433]">
                {tx.type}
              </span>
              <span className="tabular-nums shrink-0 text-[15px] font-black text-[#059669]">
                +{Number(tx.amount).toFixed(2)} DOGE
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
