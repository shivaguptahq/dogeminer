import React, { useState } from 'react'
import { ChevronLeft, ArrowRight, Clock } from 'lucide-react'
import { useDogeRush } from '../context/useDogeRush'
import {
  RpsHeroArt,
  TicTacToeHeroArt,
  SnakeHeroArt,
  CryptoQuizHeroArt,
} from './artwork/ArcadeArtwork'
import { RockPaperScissors } from './games/RockPaperScissors'
import { TicTacToe } from './games/TicTacToe'
import { SnakeGame } from './games/SnakeGame'
import { CryptoQuiz } from './games/CryptoQuiz'

const GAMES = [
  {
    id: 'snake',
    title: 'DOGE Snake',
    subtitle: 'Collect Virtual Coins & grow your streak',
    ctaClass: 'fintech-mint-grad text-white',
    Art: SnakeHeroArt,
    hasDailyLimit: false,
  },
  {
    id: 'ttt',
    title: 'Tic-Tac-Toe',
    subtitle: 'Outsmart the Doge AI in a 3x3 tactical duel',
    ctaClass: 'bg-[#6D4AFF] text-white',
    Art: TicTacToeHeroArt,
    hasDailyLimit: true,
  },
  {
    id: 'rps',
    title: 'Rock Paper Scissors',
    subtitle: 'Instant hand clash against the Arcade Bot',
    ctaClass: 'bg-gradient-to-r from-[#F5C542] to-[#F59E0B] text-[#181433]',
    Art: RpsHeroArt,
    hasDailyLimit: true,
  },
]

function formatUnlockTime(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000))
  const hrs = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  if (hrs > 0) return `${hrs}h ${mins}m`
  const secs = totalSec % 60
  return `${mins}m ${secs}s`
}

export function GamesScreen() {
  const { gameLimits, quizStatus } = useDogeRush()
  const [activeGameId, setActiveGameId] = useState(null)

  if (activeGameId === 'quiz') {
    return (
      <div className="space-y-4 pb-6 pt-1">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveGameId(null)}
            className="fintech-card inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-3.5 text-xs font-extrabold text-[#181433]"
          >
            <ChevronLeft className="h-4 w-4 text-[#6D4AFF]" />
            Games
          </button>

          <h1 className="font-game text-base font-black text-[#181433]">CRYPTO QUIZ</h1>
        </header>

        <CryptoQuiz onExit={() => setActiveGameId(null)} />
      </div>
    )
  }

  const currentGame = GAMES.find((g) => g.id === activeGameId)

  if (currentGame) {
    return (
      <div className="space-y-4 pb-6 pt-1">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveGameId(null)}
            className="fintech-card inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-3.5 text-xs font-extrabold text-[#181433]"
          >
            <ChevronLeft className="h-4 w-4 text-[#6D4AFF]" />
            Games
          </button>

          <h1 className="font-game text-base font-black text-[#181433]">
            {currentGame.title}
          </h1>
        </header>

        {activeGameId === 'rps' && <RockPaperScissors />}
        {activeGameId === 'ttt' && <TicTacToe />}
        {activeGameId === 'snake' && <SnakeGame />}
      </div>
    )
  }

  return (
    <div data-testid="games-screen" className="font-game mx-auto w-full pb-6 pt-4">
      <section className="flex flex-col items-center space-y-3.5">
        {GAMES.map((game) => {
          const ArtComponent = game.Art
          const limitInfo = game.hasDailyLimit ? gameLimits[game.id] : null
          const isLocked = Boolean(limitInfo?.isReached)

          return (
            <div
              key={game.id}
              data-testid={`game-card-${game.id}`}
              onClick={() => {
                if (!isLocked) setActiveGameId(game.id)
              }}
              role="button"
              tabIndex={isLocked ? -1 : 0}
              aria-disabled={isLocked}
              onKeyDown={(e) => {
                if (!isLocked && (e.key === 'Enter' || e.key === ' ')) setActiveGameId(game.id)
              }}
              className={`fintech-card group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[28px] p-4 transition ${
                isLocked
                  ? 'cursor-not-allowed opacity-90'
                  : 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <h2 className="font-game text-lg font-black text-[#181433]">
                    {game.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#68628A]">
                    {game.subtitle}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    disabled={isLocked}
                    data-testid={`play-game-${game.id}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLocked) setActiveGameId(game.id)
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 font-game text-xs font-black uppercase shadow-xs transition ${
                      isLocked
                        ? 'cursor-not-allowed bg-[#EDE9FE] text-[#68628A]'
                        : game.ctaClass
                    }`}
                  >
                    {game.hasDailyLimit
                      ? `PLAY · ${limitInfo.remaining} LEFT`
                      : 'PLAY NOW'}
                    {!isLocked && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>

                  {isLocked && (
                    <p
                      data-testid={`game-limit-msg-${game.id}`}
                      className="flex items-center gap-1 text-[11px] font-extrabold text-[#DC2626]"
                    >
                      <Clock className="h-3 w-3 shrink-0" />
                      Next attempt in {formatUnlockTime(limitInfo.msUntilUnlock)}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
                <ArtComponent className="h-24 w-24" />
              </div>
            </div>
          )
        })}

        {/* Fourth Card: CRYPTO QUIZ — Identical Card Design */}
        <div
          data-testid="crypto-quiz-section"
          onClick={() => {
            if (!quizStatus.isCompletedToday) setActiveGameId('quiz')
          }}
          role="button"
          tabIndex={quizStatus.isCompletedToday ? -1 : 0}
          aria-disabled={quizStatus.isCompletedToday}
          onKeyDown={(e) => {
            if (!quizStatus.isCompletedToday && (e.key === 'Enter' || e.key === ' ')) {
              setActiveGameId('quiz')
            }
          }}
          className={`fintech-card group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[28px] p-4 transition ${
            quizStatus.isCompletedToday
              ? 'cursor-not-allowed opacity-90'
              : 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
          }`}
        >
          <div className="min-w-0 flex-1 space-y-2.5">
            <div>
              <h2 className="font-game text-lg font-black text-[#181433]">
                CRYPTO QUIZ
              </h2>
              <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#68628A]">
                Test your crypto knowledge.
              </p>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                data-testid="start-quiz-btn"
                disabled={quizStatus.isCompletedToday}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!quizStatus.isCompletedToday) setActiveGameId('quiz')
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 font-game text-xs font-black uppercase shadow-xs transition ${
                  quizStatus.isCompletedToday
                    ? 'cursor-not-allowed bg-[#EDE9FE] text-[#68628A]'
                    : 'bg-[#2563EB] text-white'
                }`}
              >
                {quizStatus.isCompletedToday
                  ? `NEXT QUIZ IN ${formatUnlockTime(quizStatus.msUntilUnlock)}`
                  : 'START QUIZ'}
                {!quizStatus.isCompletedToday && <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
            <CryptoQuizHeroArt className="h-24 w-24" />
          </div>
        </div>
      </section>
    </div>
  )
}
