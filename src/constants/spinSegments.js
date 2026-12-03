export const SPIN_SEGMENTS = [
  {
    id: 0,
    label: '+1,000 VC',
    shortTop: '1,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 1000,
    weight: 30,
    bg: '#14B8A6', // Turquoise
    text: '#FFFFFF',
  },
  {
    id: 1,
    label: '+10,000 VC',
    shortTop: '10,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 10000,
    weight: 10,
    bg: '#F5C542', // Golden
    text: '#181433',
  },
  {
    id: 2,
    label: '+3,000 VC',
    shortTop: '3,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 3000,
    weight: 19,
    bg: '#6D4AFF', // Royal Purple
    text: '#FFFFFF',
  },
  {
    id: 3,
    label: '+15,000 VC',
    shortTop: '15,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 15000,
    weight: 6,
    bg: '#2DD4BF', // Mint Turquoise
    text: '#0F172A',
  },
  {
    id: 4,
    label: '+50,000 VC',
    shortTop: '50,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 50000,
    weight: 1, // Rare grand Virtual Coin prize
    bg: '#F59E0B', // Warm Amber Gold
    text: '#181433',
  },
  {
    id: 5,
    label: '+2,000 VC',
    shortTop: '2,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 2000,
    weight: 22,
    bg: '#8B5CF6', // Soft Violet
    text: '#FFFFFF',
  },
  {
    id: 6,
    label: '+30,000 VC',
    shortTop: '30,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 30000,
    weight: 2,
    bg: '#10B981', // Mint Green
    text: '#FFFFFF',
  },
  {
    id: 7,
    label: '+5,000 VC',
    shortTop: '5,000',
    shortSub: 'VC',
    kind: 'vc',
    value: 5000,
    weight: 14,
    bg: '#DDD6FE', // Soft Lavender
    text: '#181433',
  },
]

/**
 * Weighted random segment selector for Virtual Coin rewards.
 * Higher Virtual Coin prizes carry proportionally lower weights.
 */
export function selectWeightedSpinSegment(segments = SPIN_SEGMENTS) {
  const eligible = segments.filter((seg) => seg.weight > 0 && seg.kind === 'vc')
  const totalWeight = eligible.reduce((sum, seg) => sum + seg.weight, 0)

  let roll = Math.random() * totalWeight
  for (const seg of eligible) {
    roll -= seg.weight
    if (roll <= 0) return seg
  }
  return eligible[0]
}
