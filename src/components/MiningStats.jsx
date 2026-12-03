import React from 'react'
import { Gauge, Cpu, Pickaxe } from 'lucide-react'

export function MiningStats({
  effectiveMiningSpeed = 0,
  speedBoostPercent = 0,
  effectivePowerMHs = 125,
  totalMined = 0,
}) {
  return (
    <div className="fintech-card rounded-[24px] px-2 py-3.5">
      <div className="grid grid-cols-3 divide-x divide-[#EDE9FE]">
        <div className="flex flex-col items-center px-2 text-center">
          <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#D97706]">
            <Gauge className="h-4 w-4" />
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#68628A]">
            Speed
          </span>
          <span className="tabular-nums mt-0.5 font-display text-sm font-extrabold text-[#181433]">
            {effectiveMiningSpeed.toFixed(3)}
          </span>
          <span className="text-[10px] font-bold text-[#059669]">
            Ð/hr {speedBoostPercent > 0 ? `(+${speedBoostPercent}%)` : ''}
          </span>
        </div>

        <div className="flex flex-col items-center px-2 text-center">
          <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#6D4AFF]">
            <Cpu className="h-4 w-4" />
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#68628A]">
            Hashrate
          </span>
          <span className="tabular-nums mt-0.5 font-display text-sm font-extrabold text-[#181433]">
            {effectivePowerMHs}
          </span>
          <span className="text-[10px] font-semibold text-[#68628A]">MH/s Rig</span>
        </div>

        <div className="flex flex-col items-center px-2 text-center">
          <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0D9488]">
            <Pickaxe className="h-4 w-4" />
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#68628A]">
            Mined
          </span>
          <span className="tabular-nums mt-0.5 font-display text-sm font-extrabold text-[#181433]">
            {totalMined.toFixed(2)}
          </span>
          <span className="text-[10px] font-bold text-[#0D9488]">DOGE</span>
        </div>
      </div>
    </div>
  )
}
