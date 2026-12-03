import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trophy,
} from 'lucide-react'
import { useDogeRush } from '../../context/useDogeRush'
import { SNAKE_FOOD_VC_REWARD } from '../../config/hardwareConfig'
import { VirtualCoinIcon } from '../artwork/HardwareArtwork'
import { triggerHaptic } from '../../services/telegramBridge'

const GRID_SIZE = 15
const INITIAL_SNAKE = [
  { x: 7, y: 7 },
  { x: 6, y: 7 },
  { x: 5, y: 7 },
]
const INITIAL_DIR = { x: 1, y: 0 }

function spawnFood(snake) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`))
  const free = []
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y })
    }
  }
  if (free.length === 0) return { x: 0, y: 0 }
  return free[Math.floor(Math.random() * free.length)]
}

export function SnakeGame() {
  const { awardSnakeFoodVc } = useDogeRush()
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState(() => spawnFood(INITIAL_SNAKE))
  const [status, setStatus] = useState('idle')
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(12)

  const snakeRef = useRef(INITIAL_SNAKE)
  const foodRef = useRef(food)
  const scoreRef = useRef(0)
  const runIdRef = useRef(1)
  const dirRef = useRef(INITIAL_DIR)
  const nextDirRef = useRef(INITIAL_DIR)
  const touchStartRef = useRef(null)

  const changeDirection = useCallback(
    (newDir) => {
      const curr = dirRef.current
      if (curr.x + newDir.x === 0 && curr.y + newDir.y === 0) return
      nextDirRef.current = newDir
      if (status === 'idle') {
        setStatus('playing')
      }
      triggerHaptic('light')
    },
    [status]
  )

  const startOrRestart = useCallback(() => {
    const startSnake = [...INITIAL_SNAKE]
    const nextFood = spawnFood(startSnake)
    runIdRef.current += 1
    scoreRef.current = 0
    snakeRef.current = startSnake
    foodRef.current = nextFood
    dirRef.current = INITIAL_DIR
    nextDirRef.current = INITIAL_DIR
    setSnake(startSnake)
    setFood(nextFood)
    setScore(0)
    setStatus('playing')
    triggerHaptic('medium')
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        changeDirection({ x: 0, y: -1 })
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        changeDirection({ x: 0, y: 1 })
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault()
        changeDirection({ x: -1, y: 0 })
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault()
        changeDirection({ x: 1, y: 0 })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [changeDirection])

  useEffect(() => {
    if (status !== 'playing') return

    const speedMs = Math.max(95, 165 - score * 3)
    const interval = setInterval(() => {
      const prevSnake = snakeRef.current
      const activeFood = foodRef.current
      const dir = nextDirRef.current
      dirRef.current = dir
      const head = prevSnake[0]
      const nextHead = { x: head.x + dir.x, y: head.y + dir.y }

      if (
        nextHead.x < 0 ||
        nextHead.x >= GRID_SIZE ||
        nextHead.y < 0 ||
        nextHead.y >= GRID_SIZE
      ) {
        setBestScore((b) => Math.max(b, scoreRef.current))
        setStatus('gameover')
        triggerHaptic('error')
        return
      }

      const ateFood = nextHead.x === activeFood.x && nextHead.y === activeFood.y
      const bodyToCheck = ateFood ? prevSnake : prevSnake.slice(0, -1)

      if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
        setBestScore((b) => Math.max(b, scoreRef.current))
        setStatus('gameover')
        triggerHaptic('error')
        return
      }

      const nextSnake = ateFood
        ? [nextHead, ...prevSnake]
        : [nextHead, ...prevSnake.slice(0, -1)]
      snakeRef.current = nextSnake
      setSnake(nextSnake)

      if (ateFood) {
        const nextScore = scoreRef.current + 1
        scoreRef.current = nextScore
        const nextFood = spawnFood(nextSnake)
        foodRef.current = nextFood
        setFood(nextFood)
        setScore(nextScore)
        awardSnakeFoodVc(`snake-${runIdRef.current}-${nextScore}`)
      }
    }, speedMs)

    return () => clearInterval(interval)
  }, [status, score, awardSnakeFoodVc])

  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return
    if (Math.abs(dx) > Math.abs(dy)) {
      changeDirection(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 })
    } else {
      changeDirection(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 })
    }
  }

  const vcEarnedThisRun = score * SNAKE_FOOD_VC_REWARD

  return (
    <div className="space-y-3.5">
      {/* Top Score & Controls */}
      <div className="fintech-card flex items-center justify-between rounded-[24px] px-4 py-3">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase text-[#68628A]">Food</p>
            <p
              data-testid="snake-score"
              className="tabular-nums font-display text-lg font-extrabold text-[#181433]"
            >
              {score}
            </p>
          </div>
          <div className="h-6 w-px bg-[#EDE9FE]" />
          <div>
            <p className="text-[10px] font-bold uppercase text-[#68628A]">Earned</p>
            <p
              data-testid="snake-vc-earned"
              className="tabular-nums font-display text-sm font-extrabold text-[#059669]"
            >
              +{vcEarnedThisRun.toLocaleString('en-US')} VC
            </p>
          </div>
          <div className="h-6 w-px bg-[#EDE9FE]" />
          <div>
            <p className="text-[10px] font-bold uppercase text-[#68628A]">Best</p>
            <p className="tabular-nums font-display text-sm font-extrabold text-[#6D4AFF]">
              {bestScore}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={() => setStatus(status === 'playing' ? 'paused' : 'playing')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F1FF] text-[#181433]"
              aria-label={status === 'playing' ? 'Pause Snake' : 'Resume Snake'}
            >
              {status === 'playing' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={startOrRestart}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D4AFF]"
            aria-label="Restart Snake"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Light Fintech Snake Board */}
      <div
        className="fintech-card relative mx-auto aspect-square w-full max-w-[332px] touch-none overflow-hidden rounded-[26px] p-2"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="grid h-full w-full gap-[1px] rounded-2xl bg-[#EDE9FE] p-1"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const x = idx % GRID_SIZE
            const y = Math.floor(idx / GRID_SIZE)
            const segIdx = snake.findIndex((s) => s.x === x && s.y === y)
            const isHead = segIdx === 0
            const isBody = segIdx > 0
            const isFood = food.x === x && food.y === y

            return (
              <div
                key={idx}
                className="relative flex items-center justify-center rounded-[3px] bg-white/85"
              >
                {isHead && (
                  <div className="h-[94%] w-[94%] rounded-[5px] bg-[#6D4AFF] ring-1 ring-white" />
                )}
                {isBody && (
                  <div
                    className="h-[88%] w-[88%] rounded-[4px] bg-[#14B8A6]"
                    style={{ opacity: Math.max(0.45, 1 - segIdx * 0.04) }}
                  />
                )}
                {isFood && <VirtualCoinIcon className="h-[98%] w-[98%] animate-pulse" />}
              </div>
            )
          })}
        </div>

        {/* Start / Pause / GameOver Overlay */}
        {status !== 'playing' && (
          <div className="animate-modal-pop absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[26px] bg-white/90 p-5 text-center backdrop-blur-[2px]">
            {status === 'gameover' ? (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-3 py-1 text-[11px] font-extrabold uppercase text-[#059669]">
                  <Trophy className="h-3.5 w-3.5" />
                  Run Complete
                </span>
                <p className="mt-2 font-display text-2xl font-extrabold text-[#181433]">
                  Score: {score} Food
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#059669]">
                  {vcEarnedThisRun > 0
                    ? `+${vcEarnedThisRun.toLocaleString('en-US')} VC Earned!`
                    : `Eat orbs to earn +${SNAKE_FOOD_VC_REWARD} VC each`}
                </p>
                <button
                  type="button"
                  onClick={startOrRestart}
                  className="fintech-mint-grad mt-4 min-h-[48px] rounded-2xl px-6 font-display text-xs font-extrabold uppercase text-white shadow-md"
                >
                  Play Again
                </button>
              </>
            ) : status === 'paused' ? (
              <>
                <p className="font-display text-xl font-extrabold text-[#181433]">GAME PAUSED</p>
                <button
                  type="button"
                  onClick={() => setStatus('playing')}
                  className="fintech-mint-grad mt-4 min-h-[48px] rounded-2xl px-7 font-display text-xs font-extrabold uppercase text-white shadow-md"
                >
                  Resume
                </button>
              </>
            ) : (
              <>
                <VirtualCoinIcon className="mb-2 h-11 w-11" />
                <p className="font-display text-xl font-extrabold text-[#181433]">DOGE SNAKE</p>
                <p className="mt-1 max-w-[230px] text-xs font-medium text-[#68628A]">
                  Collect Virtual Coins (+{SNAKE_FOOD_VC_REWARD} VC each). Swipe or use the D-Pad below.
                </p>
                <button
                  type="button"
                  data-testid="snake-start-btn"
                  onClick={startOrRestart}
                  className="fintech-mint-grad mt-4 min-h-[48px] rounded-2xl px-7 font-display text-xs font-extrabold uppercase text-white shadow-md"
                >
                  Start Game
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* White Floating Mobile D-Pad */}
      <div className="mx-auto flex w-full max-w-[230px] flex-col items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => changeDirection({ x: 0, y: -1 })}
          className="fintech-card flex h-12 w-16 items-center justify-center rounded-2xl text-[#181433] active:bg-[#14B8A6] active:text-white"
          aria-label="Move Up"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
        <div className="flex w-full items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => changeDirection({ x: -1, y: 0 })}
            className="fintech-card flex h-12 w-16 items-center justify-center rounded-2xl text-[#181433] active:bg-[#14B8A6] active:text-white"
            aria-label="Move Left"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection({ x: 0, y: 1 })}
            className="fintech-card flex h-12 w-16 items-center justify-center rounded-2xl text-[#181433] active:bg-[#14B8A6] active:text-white"
            aria-label="Move Down"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDirection({ x: 1, y: 0 })}
            className="fintech-card flex h-12 w-16 items-center justify-center rounded-2xl text-[#181433] active:bg-[#14B8A6] active:text-white"
            aria-label="Move Right"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
