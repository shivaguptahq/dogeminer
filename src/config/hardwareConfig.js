/**
 * Centralized Mining Hardware Upgrade, Pricing & DOGE Earning Configuration.
 *
 * Levels start at Level 0 (free base hardware) and scale up to MAX_HARDWARE_LEVEL (default 50).
 * All pricing curves, hashrate gains, and weighted DOGE daily earnings calculations live here
 * so balancing requires editing only this file.
 */

export const MAX_HARDWARE_LEVEL = 50
export const TARGET_CAP_LEVEL = 30 // Level across all 7 components at which max daily DOGE rate is reached
export const BASE_RIG_HASHRATE_MHS = 125

export const MIN_DAILY_DOGE_EARNINGS = 0.5
export const MAX_DAILY_DOGE_EARNINGS = 2.0
export const SESSIONS_PER_DAY = 6 // Exact 4-hour sessions per 24-hour day (24 / 4 = 6)

export const SNAKE_FOOD_VC_REWARD = 10

const RAM_DDR_MILESTONES = [
  { minLevel: 50, gen: 'DDR6' },
  { minLevel: 40, gen: 'DDR5' },
  { minLevel: 30, gen: 'DDR4' },
  { minLevel: 20, gen: 'DDR3' },
  { minLevel: 10, gen: 'DDR2' },
  { minLevel: 0, gen: 'DDR1' },
]

function getRamSpec(level) {
  const safeLvl = Math.max(0, Math.floor(level))
  const milestone = RAM_DDR_MILESTONES.find((m) => safeLvl >= m.minLevel) || RAM_DDR_MILESTONES[5]
  let gb = 2
  if (safeLvl === 0) {
    gb = 2
  } else if (safeLvl < 10) {
    gb = 2 + safeLvl * 2
  } else if (safeLvl < 20) {
    gb = 24 + (safeLvl - 10) * 4
  } else if (safeLvl < 30) {
    gb = 64 + (safeLvl - 20) * 6
  } else if (safeLvl < 40) {
    gb = 128 + (safeLvl - 30) * 12
  } else if (safeLvl < 50) {
    gb = 256 + (safeLvl - 40) * 24
  } else {
    gb = 512 + (safeLvl - 50) * 32
  }
  return `${gb}GB ${milestone.gen}`
}

export const HARDWARE_COMPONENTS = [
  {
    id: 'gpu',
    name: 'GPU',
    fullName: 'Graphics Processing Unit',
    description: 'Drives primary hashing cores and delivers the largest boost to mining output.',
    accentBg: 'bg-[#EDE9FE]',
    accentText: 'text-[#6D4AFF]',
    pricing: {
      baseCost: 400000, // Level 0 -> Level 1
      initialGrowth: 1.35, // ~35% initial step growth
      acceleration: 0.008, // Growth percentage increases with level
    },
    dogeWeight: 0.30, // Highest contribution
    hashratePerLevel: 24,
    stabilityPerLevel: 1.1,
    formatSpec: (level) => {
      if (level === 0) return '4GB GTX Base Core'
      if (level < 10) return `${4 + level * 2}GB Hash Core`
      if (level < 20) return `${24 + (level - 10) * 4}GB Dual-GPU`
      if (level < 30) return `${64 + (level - 20) * 8}GB Pro Rig`
      if (level < 40) return `${144 + (level - 30) * 12}GB Cluster`
      return `${264 + (level - 40) * 16}GB Quantum Rig`
    },
  },
  {
    id: 'ram',
    name: 'RAM',
    fullName: 'Random Access Memory',
    description: 'Caches DAG memory blocks across DDR generations for smoother mining cycles.',
    accentBg: 'bg-[#E0F2FE]',
    accentText: 'text-[#0284C7]',
    pricing: {
      baseCost: 20000, // Level 0 -> Level 1
      initialGrowth: 1.24,
      acceleration: 0.006,
    },
    dogeWeight: 0.14, // Medium contribution
    hashratePerLevel: 9,
    stabilityPerLevel: 1.2,
    formatSpec: getRamSpec,
  },
  {
    id: 'cpu',
    name: 'CPU',
    fullName: 'Central Processing Unit',
    description: 'Coordinates worker threads and accelerates share verification across the rig.',
    accentBg: 'bg-[#EEF2FF]',
    accentText: 'text-[#2563EB]',
    pricing: {
      baseCost: 150000, // Level 0 -> Level 1
      initialGrowth: 1.30,
      acceleration: 0.007,
    },
    dogeWeight: 0.22, // High contribution
    hashratePerLevel: 16,
    stabilityPerLevel: 1.0,
    formatSpec: (level) => {
      if (level === 0) return '2-Core 2.6 GHz'
      const cores = 2 + Math.min(level, 30) * 2 + Math.max(0, level - 30) * 4
      const ghz = (2.6 + Math.min(level, 50) * 0.07).toFixed(1)
      return `${cores}-Core ${ghz} GHz`
    },
  },
  {
    id: 'ssd',
    name: 'SSD',
    fullName: 'Solid State Drive',
    description: 'Eliminates blockchain index bottlenecks with ultra-fast flash I/O reads.',
    accentBg: 'bg-[#ECFDF5]',
    accentText: 'text-[#059669]',
    pricing: {
      baseCost: 75000, // Level 0 -> Level 1
      initialGrowth: 1.27,
      acceleration: 0.0065,
    },
    dogeWeight: 0.07, // Supporting contribution
    hashratePerLevel: 6,
    stabilityPerLevel: 0.9,
    formatSpec: (level) => {
      if (level === 0) return '128GB SATA III'
      if (level < 10) return `${128 + level * 64}GB Gen3 NVMe`
      if (level < 25) return `${1 + Math.floor((level - 10) / 3)}TB Gen4 NVMe`
      if (level < 40) return `${6 + Math.floor((level - 25) / 3)}TB RAID NVMe`
      return `${12 + (level - 40)}TB Gen5 Array`
    },
  },
  {
    id: 'psu',
    name: 'PSU',
    fullName: 'Power Supply Unit',
    description: 'Delivers clean, high-efficiency voltage for sustained high-output mining.',
    accentBg: 'bg-[#FEF3C7]',
    accentText: 'text-[#B45309]',
    pricing: {
      baseCost: 100000, // Level 0 -> Level 1
      initialGrowth: 1.28,
      acceleration: 0.0065,
    },
    dogeWeight: 0.07, // Supporting contribution
    hashratePerLevel: 7,
    stabilityPerLevel: 1.4,
    formatSpec: (level) => {
      const watts = 450 + level * 45
      if (level === 0) return '450W Standard'
      if (level < 10) return `${watts}W Bronze`
      if (level < 20) return `${watts}W Gold`
      if (level < 35) return `${watts}W Platinum`
      return `${watts}W Titanium`
    },
  },
  {
    id: 'cooling',
    name: 'Cooling',
    fullName: 'Cooling System',
    description: 'Prevents thermal throttling and unlocks higher sustained hashing clocks.',
    accentBg: 'bg-[#ECFEFF]',
    accentText: 'text-[#0891B2]',
    pricing: {
      baseCost: 60000, // Level 0 -> Level 1
      initialGrowth: 1.26,
      acceleration: 0.006,
    },
    dogeWeight: 0.06, // Supporting contribution
    hashratePerLevel: 7,
    stabilityPerLevel: 1.3,
    formatSpec: (level) => {
      if (level === 0) return 'Stock Air Fan'
      if (level < 10) return `Dual-Tower Mk.${level}`
      if (level < 20) return `${240 + (level - 10) * 12}mm Liquid AIO`
      if (level < 35) return `Cryo Loop Lv.${level}`
      return `Sub-Zero Immersion Lv.${level}`
    },
  },
  {
    id: 'motherboard',
    name: 'Motherboard',
    fullName: 'Rig Mainboard & Bus',
    description: 'Expands PCIe bandwidth and unifies every upgraded component cleanly.',
    accentBg: 'bg-[#F5F3FF]',
    accentText: 'text-[#7C3AED]',
    pricing: {
      baseCost: 200000, // Level 0 -> Level 1
      initialGrowth: 1.32,
      acceleration: 0.007,
    },
    dogeWeight: 0.14, // Medium contribution
    hashratePerLevel: 12,
    stabilityPerLevel: 1.1,
    formatSpec: (level) => {
      if (level === 0) return '2-Slot Basic Bus'
      if (level < 10) return `${2 + level}-Slot PCIe Board`
      if (level < 25) return `${12 + (level - 10)}-Lane Pro VRM`
      if (level < 40) return `Server Chassis Lv.${level}`
      return `Enterprise Fabric Lv.${level}`
    },
  },
]

export const DEFAULT_HARDWARE_LEVELS = {
  gpu: 0,
  ram: 0,
  cpu: 0,
  ssd: 0,
  psu: 0,
  cooling: 0,
  motherboard: 0,
}

export function normalizeHardwareLevels(rawLevels) {
  const normalized = { ...DEFAULT_HARDWARE_LEVELS }
  if (!rawLevels || typeof rawLevels !== 'object') return normalized

  for (const item of HARDWARE_COMPONENTS) {
    const val = Number(rawLevels[item.id])
    if (Number.isFinite(val)) {
      normalized[item.id] = Math.min(MAX_HARDWARE_LEVEL, Math.max(0, Math.floor(val)))
    }
  }
  return normalized
}

function roundUpgradeCost(rawCost) {
  if (rawCost <= 10000) return Math.round(rawCost / 100) * 100
  if (rawCost <= 100000) return Math.round(rawCost / 500) * 500
  if (rawCost <= 1000000) return Math.round(rawCost / 1000) * 1000
  if (rawCost <= 10000000) return Math.round(rawCost / 10000) * 10000
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawCost)) - 2)
  return Math.round(rawCost / magnitude) * magnitude
}

/**
 * Dynamic accelerating upgrade cost curve:
 * At level 0 (Level 0 -> Level 1), cost equals baseCost exactly.
 * For each subsequent level, effective growth rate accelerates slightly with level:
 *   upgradeCost = baseCost * Π_{i=0}^{currentLevel - 1} (initialGrowth + acceleration * i)
 */
export function getUpgradeCost(componentId, currentLevel) {
  const comp = HARDWARE_COMPONENTS.find((c) => c.id === componentId)
  if (!comp) return null
  const safeLevel = Math.max(0, Math.floor(Number(currentLevel) || 0))
  if (safeLevel >= MAX_HARDWARE_LEVEL) return null

  const { baseCost, initialGrowth, acceleration } = comp.pricing
  if (safeLevel === 0) return baseCost

  let raw = baseCost
  for (let i = 0; i < safeLevel; i += 1) {
    raw *= initialGrowth + acceleration * i
  }
  return roundUpgradeCost(raw)
}

export function getComponentStats(componentId, level) {
  const comp = HARDWARE_COMPONENTS.find((c) => c.id === componentId)
  if (!comp) return { hashrateBonus: 0, label: '' }
  const safeLevel = Math.min(MAX_HARDWARE_LEVEL, Math.max(0, Math.floor(Number(level) || 0)))
  return {
    hashrateBonus: Math.round(safeLevel * comp.hashratePerLevel),
    label: comp.formatSpec(safeLevel),
  }
}

/**
 * Centralized rig performance and DOGE mining reward calculator.
 *
 * - All components at Level 0 -> ~0.50 DOGE/day (0.0833 DOGE per 4h session)
 * - Weighted component importance across all 7 hardware parts
 * - All 7 components at Level 30 -> 2.00 DOGE/day (0.3333 DOGE per 4h session)
 * - Strict daily cap at 2.00 DOGE/day even when upgraded to Level 50
 */
export function calculateRigStats(levels) {
  const safeLevels = normalizeHardwareLevels(levels)
  let bonusHashrate = 0
  let totalLevel = 0
  let stabilityPoints = 0
  let weightedProgress = 0

  for (const comp of HARDWARE_COMPONENTS) {
    const lvl = safeLevels[comp.id]
    totalLevel += lvl
    bonusHashrate += Math.round(lvl * comp.hashratePerLevel)
    stabilityPoints += lvl * comp.stabilityPerLevel

    // Normalizes each component to 1.0 at TARGET_CAP_LEVEL (30), with slight diminishing
    // headroom above 30 so unequal rigs still improve smoothly without exceeding the global cap.
    const componentProgress =
      lvl <= TARGET_CAP_LEVEL
        ? lvl / TARGET_CAP_LEVEL
        : 1 + 0.25 * ((lvl - TARGET_CAP_LEVEL) / Math.max(1, MAX_HARDWARE_LEVEL - TARGET_CAP_LEVEL))
    weightedProgress += comp.dogeWeight * componentProgress
  }

  const normalizedProgress = Math.min(1, Math.max(0, weightedProgress))
  const dailyDogeEarnings = Math.min(
    MAX_DAILY_DOGE_EARNINGS,
    Number(
      (
        MIN_DAILY_DOGE_EARNINGS +
        (MAX_DAILY_DOGE_EARNINGS - MIN_DAILY_DOGE_EARNINGS) * normalizedProgress
      ).toFixed(6)
    )
  )
  const sessionDogeEarnings = Number((dailyDogeEarnings / SESSIONS_PER_DAY).toFixed(6))
  const hourlyDogeRate = dailyDogeEarnings / 24

  const baseHashrateMHs = BASE_RIG_HASHRATE_MHS + bonusHashrate
  // Efficiency scales smoothly from 60% at Level 0 toward 99.9% as components approach Level 50
  const maxStability = HARDWARE_COMPONENTS.reduce(
    (sum, comp) => sum + MAX_HARDWARE_LEVEL * comp.stabilityPerLevel,
    0
  )
  const efficiencyPct = Number(
    Math.min(99.9, 60 + (stabilityPoints / Math.max(1, maxStability)) * 39.9).toFixed(1)
  )

  return {
    baseHashrateMHs,
    bonusHashrate,
    totalLevel,
    efficiencyPct,
    dailyDogeEarnings,
    sessionDogeEarnings,
    hourlyDogeRate,
  }
}
