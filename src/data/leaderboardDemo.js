/**
 * Demo Weekly Leaderboard Dataset (99 distinct demo miners + 1 current user = 100 total).
 * Structured cleanly so a backend API response can replace `buildWeeklyLeaderboardEntries` later.
 */

const PREFIXES = [
  'shiba', 'luna', 'doge', 'astro', 'mint', 'crypto', 'pixel', 'coin', 'turbo', 'gold',
  'nova', 'hyper', 'cyber', 'lucky', 'solar', 'aqua', 'cobalt', 'jade', 'amber', 'frost',
  'neon', 'alpha', 'mega', 'zen', 'blitz', 'spark', 'comet', 'orbit', 'velvet', 'echo',
  'prism', 'pulse', 'onyx', 'topaz', 'breeze', 'summit', 'atlas', 'vortex', 'beacon', 'flare',
]

const SUFFIXES = [
  'king', 'miner', 'wizard', 'pup', 'rush', 'fox', 'shibe', 'spark', 'core', 'pro',
  'vault', 'hash', 'node', 'pilot', 'craft', 'hound', 'dash', 'forge', 'wave', 'star',
]

const RIG_TAGS = [
  'Diamond Rig',
  'Turbo Core',
  'Gold Rig',
  'Mint Rig',
  'Silver Rig',
  'Bronze Rig',
]

const AVATAR_PALETTES = [
  { bg: '#F5C542', ink: '#181433' },
  { bg: '#14B8A6', ink: '#FFFFFF' },
  { bg: '#6D4AFF', ink: '#FFFFFF' },
  { bg: '#3B82F6', ink: '#FFFFFF' },
  { bg: '#10B981', ink: '#FFFFFF' },
  { bg: '#F59E0B', ink: '#181433' },
  { bg: '#8B5CF6', ink: '#FFFFFF' },
  { bg: '#EC4899', ink: '#FFFFFF' },
]

/**
 * Computes the Monday 00:00 UTC week identifier (YYYY-MM-DD) for weekly competition resets.
 */
export function getUtcWeekKey(date = new Date()) {
  const utcYear = date.getUTCFullYear()
  const utcMonth = date.getUTCMonth()
  const utcDay = date.getUTCDate()
  const utcDow = date.getUTCDay() // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = (utcDow + 6) % 7
  const monday = new Date(Date.UTC(utcYear, utcMonth, utcDay - daysSinceMonday))
  return monday.toISOString().slice(0, 10)
}

function generateDemoRoster() {
  const usedNames = new Set()
  const list = []

  for (let i = 0; i < 99; i += 1) {
    const p = PREFIXES[i % PREFIXES.length]
    const s = SUFFIXES[(i * 7 + Math.floor(i / PREFIXES.length)) % SUFFIXES.length]
    let username = `${p}_${s}`
    if (usedNames.has(username)) {
      username = `${p}_${s}${i + 1}`
    }
    usedNames.add(username)

    // Smooth decreasing weekly DOGE earnings curve from ~148.50 down to ~2.40
    const rawDoge = 148.5 * Math.pow(0.962, i) + ((i % 5) * 0.17)
    const doge = Number(rawDoge.toFixed(2))
    const palette = AVATAR_PALETTES[i % AVATAR_PALETTES.length]
    const tag =
      i < 5 ? RIG_TAGS[0] : i < 15 ? RIG_TAGS[1] : i < 35 ? RIG_TAGS[2] : i < 60 ? RIG_TAGS[3] : i < 82 ? RIG_TAGS[4] : RIG_TAGS[5]

    const deltaPattern = [2, 1, -1, 3, -2, 0, 1, -1, 2, 0]
    list.push({
      id: `demo-miner-${i + 1}`,
      username,
      tag,
      doge,
      delta: deltaPattern[i % deltaPattern.length],
      avatarBg: palette.bg,
      avatarInk: palette.ink,
      isCurrentUser: false,
    })
  }

  return list
}

const DEMO_ROSTER_99 = generateDemoRoster()

export function buildWeeklyLeaderboardEntries({ currentUsername, currentWeeklyDoge }) {
  const safeName = currentUsername || 'doge_miner_pro'
  const roster = DEMO_ROSTER_99.map((entry) =>
    entry.username.toLowerCase() === safeName.toLowerCase()
      ? { ...entry, username: `${entry.username}_rig` }
      : entry
  )

  const combined = [
    ...roster,
    {
      id: 'current-user',
      username: safeName,
      tag: 'Gold Rig Operator',
      doge: Number((currentWeeklyDoge || 0).toFixed(2)),
      delta: 2,
      avatarBg: '#14B8A6',
      avatarInk: '#FFFFFF',
      isCurrentUser: true,
    },
  ]

  return combined
    .sort((a, b) => b.doge - a.doge || (a.isCurrentUser ? -1 : 1))
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }))
}
