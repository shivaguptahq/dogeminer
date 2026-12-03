import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { initTelegramMiniApp, triggerHaptic } from '../services/telegramBridge'
import { getUtcWeekKey } from '../data/leaderboardDemo'
import { QUIZ_PASS_SCORE, QUIZ_REWARD_VC } from '../data/cryptoQuizQuestions'
import { validateDogecoinAddress } from '../utils/walletValidation'
import {
  DEFAULT_HARDWARE_LEVELS,
  HARDWARE_COMPONENTS,
  MAX_HARDWARE_LEVEL,
  MIN_DAILY_DOGE_EARNINGS,
  SNAKE_FOOD_VC_REWARD,
  calculateRigStats,
  getUpgradeCost,
  normalizeHardwareLevels,
} from '../config/hardwareConfig'
import { DogeRushContext } from './useDogeRush'

const STORAGE_KEY = 'doge_rush_state_v2'
const BASE_SESSION_DURATION_SECONDS = 4 * 3600 // 4 hours = 14,400s
const BASE_SESSION_DURATION_MS = BASE_SESSION_DURATION_SECONDS * 1000
const BASE_MINING_RATE_PER_HOUR = MIN_DAILY_DOGE_EARNINGS / 24 // ~0.5 DOGE/day at Level 0
const DAILY_SPIN_LIMIT = 5
const ROLLING_GAME_WINDOW_MS = 24 * 3600 * 1000
const DAILY_GAME_PLAY_LIMIT = 5
const MIN_WITHDRAWAL_DOGE = 100

function getTodayDateKey() {
  return new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local timezone
}

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-101',
    type: 'Mining Reward',
    category: 'mining',
    amount: 2.5,
    timestamp: 'Today, 21:18',
    status: 'Completed',
    note: 'Simulated cloud rig cycle',
  },
  {
    id: 'tx-102',
    type: 'Spin Reward',
    category: 'spin',
    amount: 1.0,
    timestamp: 'Today, 19:42',
    status: 'Completed',
    note: 'Lucky Wheel +1 DOGE Bonus',
  },
  {
    id: 'tx-103',
    type: 'Snake Game',
    category: 'games',
    amount: 0.5,
    timestamp: 'Today, 18:10',
    status: 'Completed',
    note: 'Collected 5 Doge coins',
  },
  {
    id: 'tx-104',
    type: 'Tic Tac Toe',
    category: 'games',
    amount: 1.0,
    timestamp: 'Today, 16:05',
    status: 'Completed',
    note: 'Victory vs AI Bot',
  },
  {
    id: 'tx-105',
    type: 'Daily Bonus',
    category: 'bonus',
    amount: 0.25,
    timestamp: 'Today, 09:00',
    status: 'Completed',
    note: 'Daily check-in reward',
  },
  {
    id: 'tx-106',
    type: 'Mining Reward',
    category: 'mining',
    amount: 4.75,
    timestamp: 'Yesterday, 22:30',
    status: 'Completed',
    note: 'Simulated cloud rig cycle',
  },
]

const INITIAL_SPIN_HISTORY = [
  { id: 'sp-1', label: '+1 DOGE Bonus', time: 'Today, 19:42', type: 'bonus' },
  { id: 'sp-2', label: '+10% Mining Speed', time: 'Yesterday, 20:15', type: 'boost' },
  { id: 'sp-3', label: '+30 Minutes Mining Boost', time: 'Nov 29, 16:08', type: 'boost' },
]

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Mining Rig Ready',
    body: 'Tap the mining core to launch a 4-hour simulated Doge session.',
    time: '2m ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: '5 Daily Lucky Spins Available',
    body: 'Spin the wheel to boost your simulated mining speed or session time.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'n-3',
    title: 'Weekly Leaderboard Active',
    body: 'Compete with 100 miners every week (resets Monday 00:00 UTC).',
    time: '5h ago',
    unread: false,
  },
]

function computeElapsedDelta(
  fromMs,
  toMs,
  boostPct,
  boostExpiresAt,
  hourlyRate = BASE_MINING_RATE_PER_HOUR
) {
  if (toMs <= fromMs) return 0
  const safeRate = typeof hourlyRate === 'number' && hourlyRate > 0 ? hourlyRate : BASE_MINING_RATE_PER_HOUR
  const totalMs = toMs - fromMs
  const boostedMs =
    boostPct > 0 && boostExpiresAt && boostExpiresAt > fromMs
      ? Math.max(0, Math.min(toMs, boostExpiresAt) - fromMs)
      : 0
  const unboostedMs = totalMs - boostedMs

  const boostedRate = safeRate * (1 + boostPct / 100)
  return (boostedMs / 3600000) * boostedRate + (unboostedMs / 3600000) * safeRate
}

function pruneRollingTimestamps(list, now) {
  if (!Array.isArray(list)) return []
  const cutoff = now - ROLLING_GAME_WINDOW_MS
  return list.filter((ts) => typeof ts === 'number' && ts > cutoff).sort((a, b) => a - b)
}

function loadInitialPersistedState() {
  const currentWeekKey = getUtcWeekKey()
  const defaults = {
    balance: 1250.75,
    todayEarnings: 24.5,
    lifetimeEarned: 3450.0,
    sourceTotals: {
      mining: 2140.25,
      games: 542.5,
      spin: 492.25,
      bonus: 275.0,
    },
    totalMined: 48.25,
    miningStatus: 'idle', // 'idle' | 'active' | 'completed'
    sessionStartTime: null,
    sessionDurationMs: BASE_SESSION_DURATION_MS,
    sessionHourlyRate: BASE_MINING_RATE_PER_HOUR,
    lastSyncTime: null,
    sessionAccumulated: 0,
    speedBoostPercent: 0,
    boostExpiresAt: null,
    spinDateKey: getTodayDateKey(),
    spinsUsedToday: 0,
    weeklyLeaderboardKey: currentWeekKey,
    weeklyLeaderboardEarned: 48.25,
    gameCompletionLog: { rps: [], ttt: [] },
    lastQuizCompletedAt: null,
    transactions: INITIAL_TRANSACTIONS,
    withdrawals: [],
    virtualCoinBalance: 0,
    hardwareUpgradeLevels: DEFAULT_HARDWARE_LEVELS,
    virtualCoinTransactions: [],
  }

  if (typeof window === 'undefined') return defaults

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const saved = JSON.parse(raw)
    const now = Date.now()
    const todayKey = getTodayDateKey()

    let state = { ...defaults, ...saved }
    const activeDurationMs =
      typeof state.sessionDurationMs === 'number' && state.sessionDurationMs > 0
        ? state.sessionDurationMs
        : BASE_SESSION_DURATION_MS
    state.sessionDurationMs = activeDurationMs

    // Reset daily free spins cleanly on each new calendar day
    if (state.spinDateKey !== todayKey) {
      state.spinDateKey = todayKey
      state.spinsUsedToday = 0
    } else {
      state.spinsUsedToday = Math.min(
        DAILY_SPIN_LIMIT,
        Math.max(0, Number(state.spinsUsedToday) || 0)
      )
    }

    // Weekly Leaderboard reset (Monday 00:00 UTC) — preserves wallet balance & transactions
    if (state.weeklyLeaderboardKey !== currentWeekKey) {
      state.weeklyLeaderboardKey = currentWeekKey
      state.weeklyLeaderboardEarned = 0
    }

    // Prune rolling 24-hour game completion timestamps
    state.gameCompletionLog = {
      rps: pruneRollingTimestamps(state.gameCompletionLog?.rps, now),
      ttt: pruneRollingTimestamps(state.gameCompletionLog?.ttt, now),
    }

    if (
      typeof state.lastQuizCompletedAt !== 'number' ||
      now - state.lastQuizCompletedAt >= ROLLING_GAME_WINDOW_MS
    ) {
      state.lastQuizCompletedAt = null
    }

    if (!Array.isArray(state.transactions)) {
      state.transactions = INITIAL_TRANSACTIONS
    }
    if (!Array.isArray(state.withdrawals)) {
      state.withdrawals = []
    }
    state.virtualCoinBalance = Math.max(0, Math.floor(Number(state.virtualCoinBalance) || 0))
    state.hardwareUpgradeLevels = normalizeHardwareLevels(state.hardwareUpgradeLevels)
    if (!Array.isArray(state.virtualCoinTransactions)) {
      state.virtualCoinTransactions = []
    }
    const rigAtLoad = calculateRigStats(state.hardwareUpgradeLevels)
    state.sessionHourlyRate =
      typeof state.sessionHourlyRate === 'number' && state.sessionHourlyRate > 0
        ? state.sessionHourlyRate
        : rigAtLoad.hourlyDogeRate

    // Settle any elapsed mining reward since lastSyncTime across page refreshes
    if (state.miningStatus === 'active' && state.sessionStartTime) {
      const sessionEnd = state.sessionStartTime + activeDurationMs
      const effectiveNow = Math.min(now, sessionEnd)
      const from = state.lastSyncTime || state.sessionStartTime
      const delta = computeElapsedDelta(
        from,
        effectiveNow,
        state.speedBoostPercent,
        state.boostExpiresAt,
        state.sessionHourlyRate
      )

      if (delta > 0) {
        state.balance += delta
        state.todayEarnings += delta
        state.lifetimeEarned += delta
        state.totalMined += delta
        state.weeklyLeaderboardEarned += delta
        state.sessionAccumulated += delta
        state.sourceTotals = {
          ...state.sourceTotals,
          mining: (state.sourceTotals?.mining || 0) + delta,
        }
      }

      state.lastSyncTime = effectiveNow

      if (now >= sessionEnd) {
        state.miningStatus = 'completed'
      }
    }

    if (state.boostExpiresAt && now >= state.boostExpiresAt) {
      state.speedBoostPercent = 0
      state.boostExpiresAt = null
    }

    return state
  } catch {
    return defaults
  }
}

export function DogeRushProvider({ children }) {
  const [tgInfo] = useState(() => initTelegramMiniApp())
  const [initialState] = useState(() => loadInitialPersistedState())

  // Core Balances
  const [balance, setBalance] = useState(initialState.balance)
  const [todayEarnings, setTodayEarnings] = useState(initialState.todayEarnings)
  const [lifetimeEarned, setLifetimeEarned] = useState(initialState.lifetimeEarned)
  const [sourceTotals, setSourceTotals] = useState(initialState.sourceTotals)

  // Mining Session State (4-hour base elapsed-time economy, extendable via Spin)
  const [miningStatus, setMiningStatus] = useState(initialState.miningStatus)
  const [sessionStartTime, setSessionStartTime] = useState(initialState.sessionStartTime)
  const [sessionDurationMs, setSessionDurationMs] = useState(initialState.sessionDurationMs)
  const [sessionHourlyRate, setSessionHourlyRate] = useState(initialState.sessionHourlyRate)
  const [lastSyncTime, setLastSyncTime] = useState(initialState.lastSyncTime)
  const [sessionMined, setSessionMined] = useState(initialState.sessionAccumulated)
  const [totalMined, setTotalMined] = useState(initialState.totalMined)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const [speedBoostPercent, setSpeedBoostPercent] = useState(initialState.speedBoostPercent)
  const [boostExpiresAt, setBoostExpiresAt] = useState(initialState.boostExpiresAt)
  const [dailyMiningTarget] = useState(50.0)

  // Daily Spin System (5 free spins per calendar day, persisted)
  const [spinDateKey, setSpinDateKey] = useState(initialState.spinDateKey)
  const [spinsUsedToday, setSpinsUsedToday] = useState(initialState.spinsUsedToday)
  const [nextSpinSeconds, setNextSpinSeconds] = useState(5420)
  const [spinHistory, setSpinHistory] = useState(INITIAL_SPIN_HISTORY)

  // Weekly Leaderboard State (Monday 00:00 UTC reset, separate from wallet balance)
  const [weeklyLeaderboardKey, setWeeklyLeaderboardKey] = useState(
    initialState.weeklyLeaderboardKey
  )
  const [weeklyLeaderboardEarned, setWeeklyLeaderboardEarned] = useState(
    initialState.weeklyLeaderboardEarned
  )

  // Rolling 24-Hour Game Limits (RPS & Tic-Tac-Toe capped at 5 completed games per 24h)
  const [gameCompletionLog, setGameCompletionLog] = useState(initialState.gameCompletionLog)
  const [lastQuizCompletedAt, setLastQuizCompletedAt] = useState(initialState.lastQuizCompletedAt)

  const availableSpins = Math.max(0, DAILY_SPIN_LIMIT - spinsUsedToday)
  const sessionDurationSeconds = Math.round(sessionDurationMs / 1000)

  // Arcade State
  const [dailyGameLimit] = useState(10.0)
  const [dailyGameEarned, setDailyGameEarned] = useState(1.6)
  const [gameRewardBalance, setGameRewardBalance] = useState(542.5)

  // Wallet & Activity State (persisted)
  const [transactions, setTransactions] = useState(initialState.transactions)
  const [withdrawals, setWithdrawals] = useState(initialState.withdrawals)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)

  // Virtual Coin (VC) & Hardware Upgrade Economy (strictly separate from DOGE)
  const [virtualCoinBalance, setVirtualCoinBalance] = useState(initialState.virtualCoinBalance)
  const [hardwareUpgradeLevels, setHardwareUpgradeLevels] = useState(
    initialState.hardwareUpgradeLevels
  )
  const [virtualCoinTransactions, setVirtualCoinTransactions] = useState(
    initialState.virtualCoinTransactions
  )

  const vcBalanceRef = useRef(initialState.virtualCoinBalance)
  const hardwareLevelsRef = useRef(initialState.hardwareUpgradeLevels)
  const awardedFoodTokensRef = useRef(new Set())

  useEffect(() => {
    vcBalanceRef.current = virtualCoinBalance
  }, [virtualCoinBalance])

  useEffect(() => {
    hardwareLevelsRef.current = hardwareUpgradeLevels
  }, [hardwareUpgradeLevels])

  const rigStats = useMemo(
    () => calculateRigStats(hardwareUpgradeLevels),
    [hardwareUpgradeLevels]
  )

  const isMining = miningStatus === 'active'

  const boostSecondsLeft = useMemo(() => {
    if (!boostExpiresAt || speedBoostPercent <= 0) return 0
    return Math.max(0, Math.ceil((boostExpiresAt - nowMs) / 1000))
  }, [boostExpiresAt, speedBoostPercent, nowMs])

  const effectiveMiningSpeed = useMemo(() => {
    const activePct = boostSecondsLeft > 0 ? speedBoostPercent : 0
    const baseRate = miningStatus === 'active' ? sessionHourlyRate : rigStats.hourlyDogeRate
    return baseRate * (1 + activePct / 100)
  }, [miningStatus, sessionHourlyRate, rigStats.hourlyDogeRate, speedBoostPercent, boostSecondsLeft])

  const effectivePowerMHs = useMemo(() => {
    const activePct = boostSecondsLeft > 0 ? speedBoostPercent : 0
    return Math.round(rigStats.baseHashrateMHs * (1 + activePct / 100))
  }, [rigStats.baseHashrateMHs, speedBoostPercent, boostSecondsLeft])

  const elapsedSeconds = useMemo(() => {
    if (miningStatus === 'idle' || !sessionStartTime) return 0
    if (miningStatus === 'completed') return sessionDurationSeconds
    return Math.min(
      sessionDurationSeconds,
      Math.max(0, Math.floor((nowMs - sessionStartTime) / 1000))
    )
  }, [miningStatus, sessionStartTime, sessionDurationSeconds, nowMs])

  const remainingSeconds = useMemo(() => {
    if (miningStatus === 'idle' || !sessionStartTime) return sessionDurationSeconds
    if (miningStatus === 'completed') return 0
    return Math.max(
      0,
      Math.ceil((sessionStartTime + sessionDurationMs - nowMs) / 1000)
    )
  }, [miningStatus, sessionStartTime, sessionDurationMs, sessionDurationSeconds, nowMs])

  const addTransaction = useCallback((type, category, amount, note = '') => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const newTx = {
      id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      category,
      amount,
      timestamp: `Today, ${hh}:${mm}`,
      status: 'Completed',
      note,
    }
    setTransactions((prev) => [newTx, ...prev])
  }, [])

  const addVirtualCoinTransaction = useCallback((type, amount, note = '') => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const newTx = {
      id: `vc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      amount,
      timestamp: `Today, ${hh}:${mm}`,
      note,
    }
    setVirtualCoinTransactions((prev) => [newTx, ...prev].slice(0, 40))
  }, [])

  const creditVirtualCoins = useCallback(
    ({ amount = 0, type = 'VC Reward', note = '' }) => {
      const whole = Math.floor(Number(amount) || 0)
      if (whole <= 0) return 0
      vcBalanceRef.current += whole
      setVirtualCoinBalance((prev) => prev + whole)
      addVirtualCoinTransaction(type, whole, note)
      triggerHaptic('success')
      return whole
    },
    [addVirtualCoinTransaction]
  )

  const awardSnakeFoodVc = useCallback(
    (foodToken) => {
      if (!foodToken || awardedFoodTokensRef.current.has(foodToken)) return 0
      awardedFoodTokensRef.current.add(foodToken)
      if (awardedFoodTokensRef.current.size > 200) {
        const oldest = awardedFoodTokensRef.current.values().next().value
        awardedFoodTokensRef.current.delete(oldest)
      }
      return creditVirtualCoins({
        amount: SNAKE_FOOD_VC_REWARD,
        type: 'Snake Game',
        note: 'Collected Virtual Coin orb',
      })
    },
    [creditVirtualCoins]
  )

  const purchaseHardwareUpgrade = useCallback(
    (componentId) => {
      const comp = HARDWARE_COMPONENTS.find((c) => c.id === componentId)
      if (!comp) {
        return { ok: false, error: 'Invalid hardware component.' }
      }

      const currentLevel = hardwareLevelsRef.current[componentId] ?? 0
      if (currentLevel >= MAX_HARDWARE_LEVEL) {
        return { ok: false, error: 'Component is already at MAX LEVEL.' }
      }

      const cost = getUpgradeCost(componentId, currentLevel)
      if (!cost || cost <= 0) {
        return { ok: false, error: 'Upgrade unavailable.' }
      }

      if (vcBalanceRef.current < cost) {
        triggerHaptic('error')
        return { ok: false, error: 'Not enough Virtual Coins!' }
      }

      const nextLevel = currentLevel + 1
      vcBalanceRef.current -= cost
      const updatedLevels = { ...hardwareLevelsRef.current, [componentId]: nextLevel }
      hardwareLevelsRef.current = updatedLevels

      setVirtualCoinBalance((prev) => Math.max(0, prev - cost))
      setHardwareUpgradeLevels(updatedLevels)
      addVirtualCoinTransaction(
        `${comp.name} Upgrade`,
        -cost,
        `Level ${currentLevel} -> Level ${nextLevel}`
      )
      triggerHaptic('success')
      return {
        ok: true,
        component: comp,
        newLevel: nextLevel,
        cost,
      }
    },
    [addVirtualCoinTransaction]
  )

  // Persist all application state to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          balance,
          todayEarnings,
          lifetimeEarned,
          sourceTotals,
          totalMined,
          miningStatus,
          sessionStartTime,
          sessionDurationMs,
          sessionHourlyRate,
          lastSyncTime,
          sessionAccumulated: sessionMined,
          speedBoostPercent,
          boostExpiresAt,
          spinDateKey,
          spinsUsedToday,
          weeklyLeaderboardKey,
          weeklyLeaderboardEarned,
          gameCompletionLog,
          lastQuizCompletedAt,
          transactions,
          withdrawals,
          virtualCoinBalance,
          hardwareUpgradeLevels,
          virtualCoinTransactions,
        })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [
    balance,
    todayEarnings,
    lifetimeEarned,
    sourceTotals,
    totalMined,
    miningStatus,
    sessionStartTime,
    sessionDurationMs,
    sessionHourlyRate,
    lastSyncTime,
    sessionMined,
    speedBoostPercent,
    boostExpiresAt,
    spinDateKey,
    spinsUsedToday,
    weeklyLeaderboardKey,
    weeklyLeaderboardEarned,
    gameCompletionLog,
    lastQuizCompletedAt,
    transactions,
    withdrawals,
    virtualCoinBalance,
    hardwareUpgradeLevels,
    virtualCoinTransactions,
  ])

  // Pure elapsed-time live unsettled reward for ultra-smooth UI updates
  const liveUnsettledDelta = useMemo(() => {
    if (miningStatus !== 'active' || !sessionStartTime) return 0
    const sessionEnd = sessionStartTime + sessionDurationMs
    const effectiveNow = Math.min(nowMs, sessionEnd)
    const from = lastSyncTime || sessionStartTime
    return computeElapsedDelta(
      from,
      effectiveNow,
      speedBoostPercent,
      boostExpiresAt,
      sessionHourlyRate
    )
  }, [
    miningStatus,
    sessionStartTime,
    sessionDurationMs,
    lastSyncTime,
    nowMs,
    speedBoostPercent,
    boostExpiresAt,
    sessionHourlyRate,
  ])

  const liveBalance = balance + liveUnsettledDelta
  const liveTodayEarnings = todayEarnings + liveUnsettledDelta
  const liveLifetimeEarned = lifetimeEarned + liveUnsettledDelta
  const liveTotalMined = totalMined + liveUnsettledDelta
  const liveWeeklyEarned = weeklyLeaderboardEarned + liveUnsettledDelta
  const liveSessionMined = sessionMined + liveUnsettledDelta
  const liveSourceTotals = useMemo(
    () => ({
      ...sourceTotals,
      mining: (sourceTotals.mining || 0) + liveUnsettledDelta,
    }),
    [sourceTotals, liveUnsettledDelta]
  )

  // Pending withdrawal reservation (prevents reserving the same DOGE balance twice)
  const pendingWithdrawalAmount = useMemo(
    () =>
      withdrawals
        .filter((wd) => wd.status === 'Pending')
        .reduce((sum, wd) => sum + (Number(wd.amount) || 0), 0),
    [withdrawals]
  )

  const availableBalance = useMemo(
    () => Math.max(0, liveBalance - pendingWithdrawalAmount),
    [liveBalance, pendingWithdrawalAmount]
  )

  // Rolling 24-hour game limit status for RPS & Tic-Tac-Toe
  const gameLimits = useMemo(() => {
    const buildStatus = (gameId) => {
      const eligible = pruneRollingTimestamps(gameCompletionLog[gameId], nowMs)
      const used = eligible.length
      const remaining = Math.max(0, DAILY_GAME_PLAY_LIMIT - used)
      const isReached = remaining === 0
      const nextAvailableAt = isReached && eligible.length > 0 ? eligible[0] + ROLLING_GAME_WINDOW_MS : null
      const msUntilUnlock = nextAvailableAt ? Math.max(0, nextAvailableAt - nowMs) : 0
      return {
        limit: DAILY_GAME_PLAY_LIMIT,
        used,
        remaining,
        isReached,
        nextAvailableAt,
        msUntilUnlock,
      }
    }
    return {
      rps: buildStatus('rps'),
      ttt: buildStatus('ttt'),
    }
  }, [gameCompletionLog, nowMs])

  const quizStatus = useMemo(() => {
    const isCompletedToday =
      typeof lastQuizCompletedAt === 'number' &&
      nowMs - lastQuizCompletedAt < ROLLING_GAME_WINDOW_MS
    const nextAvailableAt = isCompletedToday
      ? lastQuizCompletedAt + ROLLING_GAME_WINDOW_MS
      : null
    const msUntilUnlock = nextAvailableAt ? Math.max(0, nextAvailableAt - nowMs) : 0
    return {
      isCompletedToday,
      nextAvailableAt,
      msUntilUnlock,
    }
  }, [lastQuizCompletedAt, nowMs])

  // Fast 60ms display clock when mining is active for smooth rolling decimal digits
  useEffect(() => {
    const tickMs = miningStatus === 'active' ? 60 : 1000
    const timer = setInterval(() => {
      const current = Date.now()
      setNowMs(current)

      if (boostExpiresAt && current >= boostExpiresAt) {
        setSpeedBoostPercent(0)
        setBoostExpiresAt(null)
      }

      if (miningStatus === 'active' && sessionStartTime) {
        const sessionEnd = sessionStartTime + sessionDurationMs
        const effectiveNow = Math.min(current, sessionEnd)
        const from = lastSyncTime || sessionStartTime

        if (current >= sessionEnd || effectiveNow - from >= 1000) {
          const delta = computeElapsedDelta(
            from,
            effectiveNow,
            speedBoostPercent,
            boostExpiresAt,
            sessionHourlyRate
          )

          if (delta > 0) {
            setBalance((prev) => prev + delta)
            setTodayEarnings((prev) => prev + delta)
            setLifetimeEarned((prev) => prev + delta)
            setTotalMined((prev) => prev + delta)
            setWeeklyLeaderboardEarned((prev) => prev + delta)
            setSessionMined((prev) => prev + delta)
            setSourceTotals((prev) => ({
              ...prev,
              mining: prev.mining + delta,
            }))
            setLastSyncTime(effectiveNow)
          }

          if (current >= sessionEnd) {
            setMiningStatus('completed')
            const totalSession = Number((sessionMined + delta).toFixed(4))
            if (totalSession >= 0.0001) {
              addTransaction(
                'Mining Reward',
                'mining',
                totalSession,
                'Mining session completed'
              )
            }
            triggerHaptic('success')
          }
        }
      }
    }, tickMs)

    return () => clearInterval(timer)
  }, [
    miningStatus,
    sessionStartTime,
    sessionDurationMs,
    sessionHourlyRate,
    lastSyncTime,
    speedBoostPercent,
    boostExpiresAt,
    sessionMined,
    addTransaction,
  ])

  // 1s daily spin reset & Monday 00:00 UTC weekly leaderboard reset check
  useEffect(() => {
    const resetTimer = setInterval(() => {
      const todayKey = getTodayDateKey()
      if (todayKey !== spinDateKey) {
        setSpinDateKey(todayKey)
        setSpinsUsedToday(0)
      }

      const currentWeek = getUtcWeekKey()
      if (currentWeek !== weeklyLeaderboardKey) {
        setWeeklyLeaderboardKey(currentWeek)
        setWeeklyLeaderboardEarned(0)
      }

      setNextSpinSeconds((prev) => (prev > 0 ? prev - 1 : 7200))
    }, 1000)
    return () => clearInterval(resetTimer)
  }, [spinDateKey, weeklyLeaderboardKey])

  const startMiningSession = useCallback(() => {
    if (miningStatus === 'active') return
    const now = Date.now()
    const currentRig = calculateRigStats(hardwareLevelsRef.current)
    triggerHaptic('medium')
    setSessionStartTime(now)
    setSessionDurationMs(BASE_SESSION_DURATION_MS)
    setSessionHourlyRate(currentRig.hourlyDogeRate)
    setLastSyncTime(now)
    setSessionMined(0)
    setNowMs(now)
    setMiningStatus('active')
  }, [miningStatus])

  const toggleMining = useCallback(() => {
    if (miningStatus !== 'active') {
      startMiningSession()
    }
  }, [miningStatus, startMiningSession])

  const recordGameCompletion = useCallback((gameId) => {
    if (gameId !== 'rps' && gameId !== 'ttt') return
    const now = Date.now()
    setGameCompletionLog((prev) => ({
      ...prev,
      [gameId]: [...pruneRollingTimestamps(prev[gameId], now), now],
    }))
  }, [])

  const creditReward = useCallback(
    ({ amount = 0, source = 'games', title = 'Reward', note = '' }) => {
      if (amount <= 0) return 0

      let credited = amount
      if (source === 'games') {
        const remaining = Math.max(0, dailyGameLimit - dailyGameEarned)
        credited = Math.min(amount, remaining)
        if (credited <= 0) return 0
        setDailyGameEarned((prev) => Number((prev + credited).toFixed(2)))
        setGameRewardBalance((prev) => Number((prev + credited).toFixed(2)))
      }

      setBalance((prev) => Number((prev + credited).toFixed(6)))
      setTodayEarnings((prev) => Number((prev + credited).toFixed(6)))
      setLifetimeEarned((prev) => Number((prev + credited).toFixed(6)))
      setWeeklyLeaderboardEarned((prev) => Number((prev + credited).toFixed(6)))
      setSourceTotals((prev) => ({
        ...prev,
        [source]: Number(((prev[source] || 0) + credited).toFixed(6)),
      }))

      addTransaction(title, source, credited, note)
      triggerHaptic('success')
      return credited
    },
    [dailyGameLimit, dailyGameEarned, addTransaction]
  )

  const completeCryptoQuiz = useCallback(
    (correctCount) => {
      const now = Date.now()
      if (
        typeof lastQuizCompletedAt === 'number' &&
        now - lastQuizCompletedAt < ROLLING_GAME_WINDOW_MS
      ) {
        return { ok: false, passed: false, reward: 0 }
      }

      setLastQuizCompletedAt(now)

      if (correctCount >= QUIZ_PASS_SCORE) {
        const credited = creditVirtualCoins({
          amount: QUIZ_REWARD_VC,
          type: 'Quiz Reward',
          note: `Crypto Quiz (${correctCount}/10)`,
        })
        return { ok: true, passed: true, reward: credited }
      }

      triggerHaptic('warning')
      return { ok: true, passed: false, reward: 0 }
    },
    [lastQuizCompletedAt, creditVirtualCoins]
  )

  const consumeSpin = useCallback(() => {
    const todayKey = getTodayDateKey()
    if (todayKey !== spinDateKey) {
      setSpinDateKey(todayKey)
      setSpinsUsedToday(1)
      return true
    }
    if (spinsUsedToday >= DAILY_SPIN_LIMIT) return false
    setSpinsUsedToday((prev) => Math.min(DAILY_SPIN_LIMIT, prev + 1))
    return true
  }, [spinDateKey, spinsUsedToday])

  const applySpinResult = useCallback(
    (segment) => {
      if (!segment || segment.weight === 0 || segment.kind !== 'vc') {
        triggerHaptic('warning')
        return
      }

      const nowDate = new Date()
      const now = Date.now()
      const hh = String(nowDate.getHours()).padStart(2, '0')
      const mm = String(nowDate.getMinutes()).padStart(2, '0')

      setSpinHistory((prev) => [
        {
          id: `sp-${now}`,
          label: segment.label,
          time: `Today, ${hh}:${mm}`,
          type: segment.kind,
        },
        ...prev.slice(0, 9),
      ])

      creditVirtualCoins({
        amount: segment.value,
        type: 'Spin Reward',
        note: `Lucky Wheel ${segment.label}`,
      })
    },
    [creditVirtualCoins]
  )

  const grantBonusSpin = useCallback(() => {
    triggerHaptic('warning')
  }, [])

  const submitDemoWithdrawal = useCallback(
    ({ amount, address }) => {
      const numeric = Number(amount)
      if (!Number.isFinite(numeric) || numeric <= 0) {
        return { ok: false, error: 'Enter a valid withdrawal amount.' }
      }
      if (numeric < MIN_WITHDRAWAL_DOGE) {
        return { ok: false, error: `Minimum withdrawal is ${MIN_WITHDRAWAL_DOGE} DOGE.` }
      }
      if (numeric > availableBalance) {
        return { ok: false, error: 'Insufficient DOGE balance.' }
      }

      const addrCheck = validateDogecoinAddress(address)
      if (!addrCheck.valid) {
        return { ok: false, error: addrCheck.reason }
      }

      const trimmed = addrCheck.address
      const masked = `${trimmed.slice(0, 5)}...${trimmed.slice(-4)}`
      const now = new Date()
      const requestId = `WD-${String(Date.now()).slice(-6)}${Math.floor(10 + Math.random() * 89)}`
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })

      const record = {
        id: requestId,
        amount: Number(numeric.toFixed(4)),
        address: masked,
        fullAddress: trimmed,
        timestamp: `${dateStr}, ${timeStr}`,
        status: 'Pending',
      }

      // Reserve via Pending status; do not alter ledger totalBalance as if paid on-chain
      setWithdrawals((prev) => [record, ...prev])
      triggerHaptic('success')
      return { ok: true, request: record }
    },
    [availableBalance]
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }, [])

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  )

  const value = {
    tgInfo,
    balance: liveBalance,
    availableBalance,
    pendingWithdrawalAmount,
    minWithdrawalDoge: MIN_WITHDRAWAL_DOGE,
    todayEarnings: liveTodayEarnings,
    lifetimeEarned: liveLifetimeEarned,
    sourceTotals: liveSourceTotals,
    isMining,
    miningStatus,
    elapsedSeconds,
    remainingSeconds,
    sessionDurationSeconds,
    sessionDogeEstimate:
      miningStatus === 'active'
        ? Number((sessionHourlyRate * 4).toFixed(4))
        : Number(rigStats.sessionDogeEarnings.toFixed(4)),
    sessionMined: liveSessionMined,
    totalMined: liveTotalMined,
    weeklyLeaderboardKey,
    weeklyLeaderboardEarned: liveWeeklyEarned,
    baseMiningSpeed: BASE_MINING_RATE_PER_HOUR,
    effectiveMiningSpeed,
    speedBoostPercent: boostSecondsLeft > 0 ? speedBoostPercent : 0,
    boostSecondsLeft,
    effectivePowerMHs,
    rigStats,
    virtualCoinBalance,
    hardwareUpgradeLevels,
    virtualCoinTransactions,
    awardSnakeFoodVc,
    purchaseHardwareUpgrade,
    dailyMiningTarget,
    startMiningSession,
    toggleMining,
    availableSpins,
    dailySpinLimit: DAILY_SPIN_LIMIT,
    nextSpinSeconds,
    spinHistory,
    consumeSpin,
    applySpinResult,
    grantBonusSpin,
    gameLimits,
    recordGameCompletion,
    quizStatus,
    completeCryptoQuiz,
    dailyGameLimit,
    dailyGameEarned,
    gameRewardBalance,
    creditReward,
    transactions,
    withdrawals,
    submitDemoWithdrawal,
    notifications,
    unreadCount,
    markAllNotificationsRead,
  }

  return <DogeRushContext.Provider value={value}>{children}</DogeRushContext.Provider>
}
