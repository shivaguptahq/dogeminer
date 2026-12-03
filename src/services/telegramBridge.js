/**
 * Telegram Mini App & Backend Integration Adapter
 * Keeps UI decoupled so Telegram WebApp SDK (`window.Telegram.WebApp`)
 * and REST/WebSocket APIs can be wired in without touching view components.
 */

export function getTelegramWebApp() {
  if (typeof window === 'undefined') return null
  return window.Telegram?.WebApp || null
}

export function initTelegramMiniApp() {
  const tg = getTelegramWebApp()
  if (!tg) {
    return {
      isTelegram: false,
      platform: 'web-preview',
      user: {
        id: 'demo-88412',
        username: 'doge_miner_pro',
        firstName: 'Alex',
        lastName: 'Doge',
        tier: 'Gold Rig Operator',
      },
    }
  }

  try {
    tg.ready?.()
    tg.expand?.()
    tg.setHeaderColor?.('#E9E4FF')
    tg.setBackgroundColor?.('#E9E4FF')
  } catch {
    // Ignore when running outside Telegram container
  }

  const tgUser = tg.initDataUnsafe?.user
  return {
    isTelegram: true,
    platform: tg.platform || 'telegram',
    user: {
      id: tgUser?.id ? String(tgUser.id) : 'tg-user',
      username: tgUser?.username || 'doge_miner_pro',
      firstName: tgUser?.first_name || 'Miner',
      lastName: tgUser?.last_name || '',
      tier: 'Gold Rig Operator',
    },
  }
}

export function triggerHaptic(type = 'light') {
  const tg = getTelegramWebApp()
  if (!tg?.HapticFeedback) return
  try {
    if (type === 'success' || type === 'warning' || type === 'error') {
      tg.HapticFeedback.notificationOccurred(type)
    } else {
      tg.HapticFeedback.impactOccurred(type)
    }
  } catch {
    // No-op fallback outside Telegram
  }
}
