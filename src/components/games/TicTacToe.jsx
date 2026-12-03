import React, { useState, useEffect, useCallback } from 'react'
import { RotateCcw, Award, Clock } from 'lucide-react'
import { useDogeRush } from '../../context/useDogeRush'
import { triggerHaptic } from '../../services/telegramBridge'

const WIN_LINES = [
  { combo: [0, 1, 2], coords: { x1: 14, y1: 50, x2: 286, y2: 50 } },
  { combo: [3, 4, 5], coords: { x1: 14, y1: 150, x2: 286, y2: 150 } },
  { combo: [6, 7, 8], coords: { x1: 14, y1: 250, x2: 286, y2: 250 } },
  { combo: [0, 3, 6], coords: { x1: 50, y1: 14, x2: 50, y2: 286 } },
  { combo: [1, 4, 7], coords: { x1: 150, y1: 14, x2: 150, y2: 286 } },
  { combo: [2, 5, 8], coords: { x1: 250, y1: 14, x2: 250, y2: 286 } },
  { combo: [0, 4, 8], coords: { x1: 18, y1: 18, x2: 282, y2: 282 } },
  { combo: [2, 4, 6], coords: { x1: 282, y1: 18, x2: 18, y2: 282 } },
]

function evaluateBoard(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line.combo
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: null }
  return null
}

function chooseAiMove(board) {
  const empty = board
    .map((v, idx) => (v === null ? idx : null))
    .filter((v) => v !== null)
  if (empty.length === 0) return null

  for (const idx of empty) {
    const copy = [...board]
    copy[idx] = 'O'
    if (evaluateBoard(copy)?.winner === 'O') return idx
  }

  if (Math.random() < 0.85) {
    for (const idx of empty) {
      const copy = [...board]
      copy[idx] = 'X'
      if (evaluateBoard(copy)?.winner === 'X') return idx
    }
  }

  if (board[4] === null && Math.random() < 0.7) return 4
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null)
  if (corners.length > 0 && Math.random() < 0.65) {
    return corners[Math.floor(Math.random() * corners.length)]
  }

  return empty[Math.floor(Math.random() * empty.length)]
}

function formatUnlockTime(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000))
  const hrs = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  if (hrs > 0) return `${hrs}h ${mins}m`
  const secs = totalSec % 60
  return `${mins}m ${secs}s`
}

export function TicTacToe() {
  const { gameLimits, recordGameCompletion } = useDogeRush()
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isAiTurn, setIsAiTurn] = useState(false)
  const [result, setResult] = useState(null)
  const [score, setScore] = useState({ wins: 0, draws: 0, losses: 0 })
  const [history, setHistory] = useState([])

  const limitInfo = gameLimits.ttt
  const isLocked = limitInfo.isReached

  const finishGame = useCallback(
    (evalRes) => {
      // Structure ready for future Virtual Coin (VC) winner rewards (DOGE rewards removed)
      if (evalRes.winner === 'X') {
        triggerHaptic('success')
        setScore((s) => ({ ...s, wins: s.wins + 1 }))
      } else if (evalRes.winner === 'draw') {
        setScore((s) => ({ ...s, draws: s.draws + 1 }))
      } else {
        setScore((s) => ({ ...s, losses: s.losses + 1 }))
      }

      // Count game ONLY once completed
      recordGameCompletion('ttt')

      setResult({ ...evalRes })
      setHistory((prev) => [
        {
          id: Date.now(),
          outcome: evalRes.winner === 'X' ? 'Win' : evalRes.winner === 'draw' ? 'Draw' : 'Lose',
        },
        ...prev.slice(0, 4),
      ])
    },
    [recordGameCompletion]
  )

  const handleCellClick = (index) => {
    const isFreshBoard = board.every((c) => c === null)
    if (isFreshBoard && isLocked) return
    if (board[index] || result || isAiTurn) return
    triggerHaptic('light')

    const nextBoard = [...board]
    nextBoard[index] = 'X'
    setBoard(nextBoard)

    const evalRes = evaluateBoard(nextBoard)
    if (evalRes) {
      finishGame(evalRes)
    } else {
      setIsAiTurn(true)
    }
  }

  useEffect(() => {
    if (!isAiTurn || result) return
    const timer = setTimeout(() => {
      const move = chooseAiMove(board)
      if (move === null) {
        setIsAiTurn(false)
        return
      }
      const nextBoard = [...board]
      nextBoard[move] = 'O'
      setBoard(nextBoard)
      setIsAiTurn(false)

      const evalRes = evaluateBoard(nextBoard)
      if (evalRes) {
        finishGame(evalRes)
      }
    }, 420)
    return () => clearTimeout(timer)
  }, [isAiTurn, result, board, finishGame])

  const resetGame = () => {
    if (isLocked) return
    setBoard(Array(9).fill(null))
    setIsAiTurn(false)
    setResult(null)
  }

  return (
    <div className="space-y-4">
      <div className="fintech-card grid grid-cols-3 divide-x divide-[#EDE9FE] rounded-[24px] py-3 text-center">
        <div>
          <p className="text-[10px] font-bold uppercase text-[#68628A]">You (X)</p>
          <p className="tabular-nums font-game text-lg font-black text-[#6D4AFF]">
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
          <p className="text-[10px] font-bold uppercase text-[#68628A]">AI (O)</p>
          <p className="tabular-nums font-game text-lg font-black text-[#F59E0B]">
            {score.losses}
          </p>
        </div>
      </div>

      {isLocked && (
        <div
          data-testid="ttt-limit-banner"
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

      <div className="fintech-card relative rounded-[28px] p-4">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-bold text-[#68628A]">
            {result
              ? result.winner === 'X'
                ? 'Victory!'
                : result.winner === 'draw'
                  ? 'Draw!'
                  : 'AI Won This Round'
              : isAiTurn
                ? 'Doge AI is thinking...'
                : `Your Turn • ${limitInfo.remaining}/${limitInfo.limit} plays left`}
          </span>
          <button
            type="button"
            disabled={isLocked}
            onClick={resetGame}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-extrabold ${
              isLocked
                ? 'cursor-not-allowed bg-[#F4F1FF] text-[#9299A8]'
                : 'bg-[#EDE9FE] text-[#6D4AFF] hover:bg-[#DDD6FE]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[300px] rounded-[24px] bg-[#F4F1FF] p-2.5">
          <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-2.5">
            {board.map((cell, idx) => {
              const isWinningCell = result?.line?.combo.includes(idx)
              const isFreshBoard = board.every((c) => c === null)
              const cellDisabled =
                Boolean(cell) || Boolean(result) || isAiTurn || (isFreshBoard && isLocked)
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`ttt-cell-${idx}`}
                  onClick={() => handleCellClick(idx)}
                  disabled={cellDisabled}
                  className={`flex items-center justify-center rounded-2xl bg-white shadow-xs transition active:scale-95 ${
                    isWinningCell
                      ? 'ring-2 ring-[#10B981] bg-[#ECFDF5]'
                      : cellDisabled
                        ? 'opacity-75'
                        : 'hover:ring-2 hover:ring-[#C4B5FD]'
                  }`}
                  aria-label={`Board cell ${idx + 1}`}
                >
                  {cell === 'X' && (
                    <svg viewBox="0 0 60 60" className="h-11 w-11">
                      <path
                        d="M16 16L44 44M44 16L16 44"
                        stroke="#6D4AFF"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  {cell === 'O' && (
                    <svg viewBox="0 0 60 60" className="h-11 w-11">
                      <circle
                        cx="30"
                        cy="30"
                        r="16"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="6.5"
                      />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>

          {result?.line && (
            <svg viewBox="0 0 300 300" className="pointer-events-none absolute inset-0 h-full w-full p-2.5">
              <line
                x1={result.line.coords.x1}
                y1={result.line.coords.y1}
                x2={result.line.coords.x2}
                y2={result.line.coords.y2}
                stroke="#10B981"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          )}

          {result && (
            <div className="animate-modal-pop absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[24px] bg-white/92 p-5 text-center backdrop-blur-[2px]">
              <span
                className={`rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase ${
                  result.winner === 'X'
                    ? 'bg-[#D1FAE5] text-[#059669]'
                    : result.winner === 'draw'
                      ? 'bg-[#FEF3C7] text-[#B45309]'
                      : 'bg-[#FEE2E2] text-[#DC2626]'
                }`}
              >
                {result.winner === 'X'
                  ? 'VICTORY!'
                  : result.winner === 'draw'
                    ? 'DRAW GAME'
                    : 'AI WINS'}
              </span>
              <p className="mt-2 font-game text-2xl font-black text-[#181433]">
                {result.winner === 'X'
                  ? 'You Outsmarted AI'
                  : result.winner === 'draw'
                    ? 'Match Tied'
                    : 'Try Again'}
              </p>
              <button
                type="button"
                disabled={isLocked}
                onClick={resetGame}
                className={`mt-4 min-h-[46px] rounded-2xl px-6 font-game text-xs font-black uppercase shadow-md ${
                  isLocked
                    ? 'cursor-not-allowed bg-[#EDE9FE] text-[#68628A]'
                    : 'fintech-mint-grad text-white'
                }`}
              >
                {isLocked ? 'Daily Limit Reached' : 'Play Again'}
              </button>
            </div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div className="fintech-card rounded-[24px] p-4">
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#181433]">
            <Award className="h-3.5 w-3.5 text-[#6D4AFF]" />
            Match History
          </p>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <span
                key={item.id}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  item.outcome === 'Win'
                    ? 'bg-[#D1FAE5] text-[#059669]'
                    : item.outcome === 'Draw'
                      ? 'bg-[#FEF3C7] text-[#B45309]'
                      : 'bg-[#FEE2E2] text-[#DC2626]'
                }`}
              >
                {item.outcome}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
