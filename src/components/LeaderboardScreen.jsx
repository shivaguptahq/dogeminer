import React, { useMemo } from 'react'
import { useDogeRush } from '../context/useDogeRush'
import { buildWeeklyLeaderboardEntries } from '../data/leaderboardDemo'
import { DogeCoinMini } from './artwork/DogeCoinArt'

function MedalBadge({ rank }) {
  const palette =
    rank === 1
      ? { bg: '#F5C542', rim: '#D97706', text: '#181433' }
      : rank === 2
        ? { bg: '#E2E8F0', rim: '#94A3B8', text: '#1E293B' }
        : { bg: '#FDBA74', rim: '#C2410C', text: '#431407' }

  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0 drop-shadow-xs" aria-label={`Rank ${rank}`}>
      <circle cx="16" cy="16" r="14" fill={palette.bg} stroke={palette.rim} strokeWidth="2" />
      <text
        x="16"
        y="20.5"
        textAnchor="middle"
        fill={palette.text}
        fontSize="13"
        fontWeight="900"
        fontFamily="Nunito, sans-serif"
      >
        {rank}
      </text>
    </svg>
  )
}

function MinerAvatar({ username, bg, ink, sizeClass = 'h-10 w-10 text-sm', circular = false }) {
  return (
    <div
      className={`font-game flex shrink-0 items-center justify-center font-black shadow-xs ${
        circular ? 'rounded-full' : 'rounded-2xl'
      } ${sizeClass}`}
      style={{ backgroundColor: bg, color: ink }}
    >
      {username.slice(0, 2).toUpperCase()}
    </div>
  )
}

export function LeaderboardScreen() {
  const { tgInfo, weeklyLeaderboardEarned } = useDogeRush()

  const entries = useMemo(
    () =>
      buildWeeklyLeaderboardEntries({
        currentUsername: tgInfo.user.username,
        currentWeeklyDoge: weeklyLeaderboardEarned,
      }),
    [tgInfo.user.username, weeklyLeaderboardEarned]
  )

  const podiumOrder = [entries[1], entries[0], entries[2]].filter(Boolean)
  const restList = entries.slice(3)

  return (
    <div data-testid="leaderboard-screen" className="font-game space-y-5 pb-6 pt-1">
      {/* Preserved Top 3 Gold / Silver / Bronze Podium */}
      <section data-testid="leaderboard-podium" className="grid grid-cols-3 items-end gap-2 pt-1">
        {podiumOrder.map((miner) => {
          const isFirst = miner.rank === 1
          const isSecond = miner.rank === 2
          const heightClass = isFirst ? 'pt-4 pb-3.5' : isSecond ? 'pt-3 pb-3' : 'pt-2.5 pb-2.5'
          const borderClass = isFirst
            ? 'border-2 border-[#F5C542] bg-gradient-to-b from-[#FFFDF2] to-white'
            : isSecond
              ? 'border border-[#CBD5E1] bg-white'
              : 'border border-[#FDBA74] bg-white'

          return (
            <div
              key={miner.id}
              data-testid={miner.isCurrentUser ? 'leaderboard-current-user' : undefined}
              className={`relative flex flex-col items-center rounded-[24px] px-2 text-center shadow-sm ${heightClass} ${borderClass}`}
            >
              <div className="mb-1.5">
                <MedalBadge rank={miner.rank} />
              </div>
              <MinerAvatar
                username={miner.username}
                bg={miner.avatarBg}
                ink={miner.avatarInk}
                sizeClass={isFirst ? 'h-12 w-12 text-base ring-2 ring-[#F5C542]' : 'h-10 w-10 text-xs'}
              />
              <p className="mt-2 w-full truncate text-xs font-black text-[#181433]">
                {miner.username}
              </p>
              {miner.isCurrentUser && (
                <span className="mt-0.5 rounded-full bg-[#14B8A6] px-2 py-0.5 text-[9px] font-black uppercase text-white">
                  YOU
                </span>
              )}
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#F4F1FF] px-2 py-0.5">
                <DogeCoinMini className="h-3.5 w-3.5" />
                <span className="tabular-nums text-[11px] font-black text-[#181433]">
                  {miner.doge.toFixed(1)}
                </span>
              </div>
            </div>
          )
        })}
      </section>

      {/* Ranks #4 - #100: Rank Number | Username | DOGE Earnings (No Avatars/Cards) */}
      <section
        data-testid="leaderboard-list"
        className="divide-y divide-[#D6CFF7]/80"
      >
        {restList.map((miner) => (
          <div
            key={miner.id}
            data-testid={miner.isCurrentUser ? 'leaderboard-current-user' : 'leaderboard-row'}
            className={`flex items-center justify-between gap-3 py-3 ${
              miner.isCurrentUser
                ? 'rounded-2xl bg-[#14B8A6]/14 px-2.5'
                : 'px-1'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`tabular-nums w-10 shrink-0 text-sm font-black ${
                  miner.isCurrentUser ? 'text-[#0D9488]' : 'text-[#68628A]'
                }`}
              >
                #{miner.rank}
              </span>

              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate text-[14px] font-extrabold text-[#181433]">
                  {miner.username}
                </p>
                {miner.isCurrentUser && (
                  <span className="shrink-0 rounded-full bg-[#14B8A6] px-2 py-0.5 text-[9px] font-black uppercase text-white">
                    YOU
                  </span>
                )}
              </div>
            </div>

            <span className="tabular-nums shrink-0 text-right text-[13px] font-black text-[#059669]">
              +{miner.doge.toFixed(2)} DOGE
            </span>
          </div>
        ))}
      </section>
    </div>
  )
}
