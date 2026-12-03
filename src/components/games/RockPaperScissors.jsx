import React, { useState } from 'react'
import { RotateCcw, Trophy, Clock } from 'lucide-react'
import { useDogeRush } from '../../context/useDogeRush'
import { RpsHandIllustration } from '../artwork/ArcadeArtwork'
import { triggerHaptic } from '../../services/telegramBridge'

const CHOICES = ['rock', 'paper', 'scissors']

function decideWinner(player, cpu) {
  if (player === cpu) return 'draw'
  if (
    (player === 'rock' && cpu === 'scissors') ||
    (player === 'paper' && cpu === 'rock') ||
    (player === 'scissors' && cpu === 'paper')
  ) {
    return 'win'
  }
  return 'lose'
}

function formatUnlockTime(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000))
  const hrs = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  if (hrs > 0) return `${hrs}h ${mins}m`
  const secs = totalSec % 60
  return `${mins}m ${secs}s`
}

export function RockPaperScissors() {
  const { gameLimits, recordGameCompletion } = useDogeRush()
  const [score, setScore] = useState({ wins: 0, draws: 0, losses: 0 })
  const [round, setRound] = useState(null)
  const [isRevealing, setIsRevealing] = useState(false)
  const [history, setHistory] = useState([])

  const limitInfo = gameLimits.rps
  const isLocked = limitInfo.isReached

  const playChoice = (playerChoice) => {
    if (isRevealing || isLocked) return
    triggerHaptic('light')
    setIsRevealing(true)
    setRound({ player: playerChoice, cpu: null, outcome: null })

    setTimeout(() => {
      const cpuChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)]
      const outcome = decideWinner(playerChoice, cpuChoice)

      // Structure ready for future Virtual Coin (VC) winner rewards (DOGE rewards removed)
      if (outcome === 'win') {
        triggerHaptic('success')
      }

      // Count game ONLY once it has completed
      recordGameCompletion('rps')

      setScore((prev) => ({
        wins: prev.wins + (outcome === 'win' ? 1 : 0),
        draws: prev.draws + (outcome === 'draw' ? 1 : 0),
        losses: prev.losses + (outcome === 'lose' ? 1 : 0),
      }))

      setRound({ player: playerChoice, cpu: cpuChoice, outcome })
      setHistory((prev) => [
        { id: Date.now(), player: playerChoice, cpu: cpuChoice, outcome },
        ...prev.slice(0, 5),
      ])
      setIsRevealing(false)
    }, 520)
  }

  return (
    <div className="space-y-4">
      {/* Scoreboard */}
      <div className="fintech-card grid grid-cols-3 divide-x divide-[#EDE9FE] rounded-[24px] py-3 text-center">
        <div>
          <p className="text-[10px] font-bold uppercase text-[#68628A]">Wins</p>
          <p className="tabular-nums font-game text-lg font-black text-[#10B981]">
            {score.wins}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[#68628A]">Draws</p>
          <p className="tabular-nums font-game text-lg font-black text-[#181433]">
            {score.draws}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-[#68628A]">Losses</p>
          <p className="tabular-nums font-game text-lg font-black text-[#EF4444]">
            {score.losses}
          </p>
        </div>
      </div>

      {/* Rolling 24h Limit Banner when reached */}
      {isLocked && (
        <div
          data-testid="rps-limit-banner"
          className="flex items-center justify-between gap-2 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-extrabold text-[#DC2626]"
        >
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            Daily limit reached
          </span>
          <span className="tabular-nums text-[11px] text-[#991B1B]">
            Play again in {formatUnlockTime(limitInfo.msUntilUnlock)}
          </span>
        </div>
      )}

      {/* Clash Arena */}
      <div className="fintech-card relative overflow-hidden rounded-[28px] p-5">
        <div className="mb-3 flex items-center justify-between text-[11px] font-bold text-[#68628A]">
          <span>YOU</span>
          <span className="tabular-nums text-[10px] font-extrabold text-[#68628A]">
            {limitInfo.remaining}/{limitInfo.limit} plays left
          </span>
          <span>DOGE BOT</span>
        </div>

        <div className="grid grid-cols-3 items-center gap-2 py-2">
          <div className="flex flex-col items-center gap-2">
            {round ? (
              <RpsHandIllustration choice={round.player} active className="h-20 w-20" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-[#DDD6FE] bg-[#F4F1FF] text-xs font-bold text-[#68628A]">
                PICK
              </div>
            )}
            <span className="text-xs font-extrabold capitalize text-[#181433]">
              {round ? round.player : 'Your Move'}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            {isRevealing ? (
              <span className="animate-pulse font-game text-sm font-black text-[#6D4AFF]">
                CLASH...
              </span>
            ) : round?.outcome ? (
              <div className="space-y-1">
                <span
                  className={`inline-block rounded-full px-3 py-1 font-game text-xs font-black uppercase ${
                    round.outcome === 'win'
                      ? 'bg-[#D1FAE5] text-[#059669]'
                      : round.outcome === 'lose'
                        ? 'bg-[#FEE2E2] text-[#DC2626]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {round.outcome === 'win'
                    ? 'YOU WIN!'
                    : round.outcome === 'lose'
                      ? 'YOU LOSE'
                      : 'DRAW'}
                </span>
              </div>
            ) : (
              <span className="font-game text-lg font-black text-[#C4B5FD]">VS</span>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            {round?.cpu ? (
              <RpsHandIllustration
                choice={round.cpu}
                active={round.outcome === 'lose'}
                className="h-20 w-20"
              />
            ) : (
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-[#DDD6FE] bg-[#F4F1FF] text-xs font-bold text-[#68628A] ${
                  isRevealing ? 'animate-bounce' : ''
                }`}
              >
                ?
              </div>
            )}
            <span className="text-xs font-extrabold capitalize text-[#181433]">
              {round?.cpu ? round.cpu : 'Waiting'}
            </span>
          </div>
        </div>

        {round && !isRevealing && (
          <button
            type="button"
            disabled={isLocked}
            onClick={() => setRound(null)}
            className={`mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-xs font-extrabold uppercase ${
              isLocked
                ? 'cursor-not-allowed bg-[#F4F1FF] text-[#9299A8]'
                : 'bg-[#EDE9FE] text-[#6D4AFF] hover:bg-[#DDD6FE]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isLocked ? 'Daily Limit Reached' : 'Play Again'}
          </button>
        )}
      </div>

      {/* Choice Buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        {CHOICES.map((choice) => (
          <button
            key={choice}
            type="button"
            data-testid={`rps-choice-${choice}`}
            disabled={isRevealing || isLocked}
            onClick={() => playChoice(choice)}
            className={`fintech-card flex min-h-[108px] flex-col items-center justify-center gap-2 rounded-[24px] p-2.5 transition ${
              isLocked
                ? 'cursor-not-allowed opacity-50'
                : 'active:scale-95 hover:-translate-y-0.5'
            } ${round?.player === choice ? 'ring-2 ring-[#6D4AFF]' : ''}`}
          >
            <RpsHandIllustration
              choice={choice}
              active={round?.player === choice}
              className="h-14 w-14"
            />
            <span className="font-game text-xs font-black capitalize text-[#181433]">
              {choice}
            </span>
          </button>
        ))}
      </div>

      {/* Match History */}
      {history.length > 0 && (
        <div className="fintech-card rounded-[24px] p-4">
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#181433]">
            <Trophy className="h-3.5 w-3.5 text-[#F59E0B]" />
            Recent Matches
          </p>
          <div className="space-y-1.5">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-[#F4F1FF] px-3 py-2 text-xs"
              >
                <span className="font-medium capitalize text-[#68628A]">
                  {item.player} vs {item.cpu}
                </span>
                <span
                  className={`font-extrabold uppercase ${
                    item.outcome === 'win'
                      ? 'text-[#059669]'
                      : item.outcome === 'lose'
                        ? 'text-[#DC2626]'
                        : 'text-[#D97706]'
                  }`}
                >
                  {item.outcome}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
