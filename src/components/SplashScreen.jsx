import React, { useEffect, useRef, useState } from 'react'
import splashArtwork from '../assets/DogeCoin Splash Screen.webp'

const STATUS_MESSAGES = [
  'Loading assets...',
  'Initializing DOGE Miner...',
  'Connecting to cloud mining...',
  'Preparing your mining dashboard...',
]

const MIN_SPLASH_MS = 1350 // Target ~1.35s-1.5s when background initialization is ready
const MAX_SPLASH_MS = 3000 // Hard ceiling so users are never trapped on splash
const EXIT_FADE_MS = 180

export function SplashScreen({ isContextReady = true, onComplete }) {
  const [progress, setProgress] = useState(0)
  const [messageIndex, setMessageIndex] = useState(0)
  const [messageVisible, setMessageVisible] = useState(true)
  const [exiting, setExiting] = useState(false)

  const onCompleteRef = useRef(onComplete)
  const isContextReadyRef = useRef(isContextReady)
  const assetLoadedRef = useRef(false)
  const fontsAndPaintReadyRef = useRef(false)
  const finishedRef = useRef(false)
  const msgIdxRef = useRef(0)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    isContextReadyRef.current = isContextReady
  }, [isContextReady])

  useEffect(() => {
    let cancelled = false
    let rafId = null
    let exitTimerId = null
    let msgFadeTimerId = null
    const startTime = performance.now()

    // Background readiness task 1: ensure WEBP image is decoded
    const preloadImg = new Image()
    preloadImg.src = splashArtwork
    const markAssetReady = () => {
      assetLoadedRef.current = true
    }
    if (preloadImg.complete) {
      markAssetReady()
    } else {
      preloadImg.onload = markAssetReady
      preloadImg.onerror = markAssetReady
      if (typeof preloadImg.decode === 'function') {
        preloadImg.decode().then(markAssetReady).catch(markAssetReady)
      }
    }

    // Background readiness task 2: wait for initial paint frame + fonts (bounded so offline never stalls)
    const fontPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => setTimeout(resolve, 850)),
          ])
        : Promise.resolve()

    Promise.allSettled([fontPromise]).then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) {
            fontsAndPaintReadyRef.current = true
          }
        })
      })
    })

    const updateMessageIndex = (pct) => {
      const nextIdx =
        pct < 25 ? 0 : pct < 55 ? 1 : pct < 82 ? 2 : 3
      if (nextIdx !== msgIdxRef.current) {
        msgIdxRef.current = nextIdx
        setMessageVisible(false)
        if (msgFadeTimerId !== null) clearTimeout(msgFadeTimerId)
        msgFadeTimerId = setTimeout(() => {
          if (!cancelled) {
            setMessageIndex(nextIdx)
            setMessageVisible(true)
          }
        }, 110)
      }
    }

    const completeSplash = () => {
      if (finishedRef.current || cancelled) return
      finishedRef.current = true
      setProgress(100)
      updateMessageIndex(100)
      setExiting(true)
      exitTimerId = setTimeout(() => {
        if (!cancelled) {
          onCompleteRef.current?.()
        }
      }, EXIT_FADE_MS)
    }

    const tick = (now) => {
      if (cancelled || finishedRef.current) return

      const elapsed = now - startTime
      const allReady =
        Boolean(isContextReadyRef.current) &&
        assetLoadedRef.current &&
        fontsAndPaintReadyRef.current

      // Smooth time-based ease toward completion, capped at 92% until background init is ready
      const targetRatio = elapsed / MIN_SPLASH_MS
      const easedRatio = 1 - Math.pow(1 - Math.min(1, targetRatio), 2.1)
      let visualPct = easedRatio * 100

      if (!allReady && elapsed < MAX_SPLASH_MS) {
        // Approach 92% smoothly if background tasks take longer than MIN_SPLASH_MS
        const slowProgress = 72 + 20 * (1 - Math.exp(-Math.max(0, elapsed - 600) / 700))
        visualPct = Math.min(visualPct, slowProgress, 92)
      }

      const clampedPct = Math.min(100, Math.max(0, visualPct))
      setProgress(clampedPct)
      updateMessageIndex(clampedPct)

      if ((allReady && elapsed >= MIN_SPLASH_MS) || elapsed >= MAX_SPLASH_MS) {
        completeSplash()
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (exitTimerId !== null) clearTimeout(exitTimerId)
      if (msgFadeTimerId !== null) clearTimeout(msgFadeTimerId)
    }
  }, [])

  return (
    <div
      data-testid="splash-screen"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#0038DB] transition-opacity duration-200 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div className="relative h-full w-full max-w-[440px] overflow-hidden bg-[#0038DB]">
        {/* Existing Dogecoin Splash Screen Artwork (Preserved Completely) */}
        <img
          src={splashArtwork}
          alt="Dogecoin Miner"
          decoding="async"
          fetchPriority="high"
          onLoad={() => {
            assetLoadedRef.current = true
          }}
          className="block h-full w-full select-none object-cover object-[50%_43%]"
          draggable={false}
        />

        {/* Bottom Progress Bar & Fading Status Text Overlay */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center"
          style={{
            paddingBottom: 'clamp(14px, calc(37dvh - 224px), 124px)',
          }}
        >
          {/* Capsule Progress Track (~80% width, 16px height) */}
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Loading Dogecoin Miner"
            data-testid="splash-progress-track"
            className="h-[16px] w-[80%] max-w-[356px] overflow-hidden rounded-full bg-[#06247C] p-[2px] ring-1 ring-[#3B82F6]/35 shadow-[0_6px_18px_rgba(2,14,58,0.55),inset_0_2px_4px_rgba(2,12,48,0.65)]"
          >
            <div
              data-testid="splash-progress-fill"
              className="relative h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #FFE24A 0%, #FFB800 54%, #FF8C00 100%)',
                boxShadow: '0 0 10px rgba(255, 194, 36, 0.55)',
              }}
            >
              <div className="h-[45%] w-full rounded-full bg-gradient-to-b from-white/45 to-transparent" />
            </div>
          </div>

          {/* Dynamic Fading Status Message Below Bar */}
          <p
            data-testid="splash-status-text"
            className={`font-game mt-2.5 text-center text-[13px] font-bold tracking-wide text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-opacity duration-150 ${
              messageVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {STATUS_MESSAGES[messageIndex]}
          </p>
        </div>
      </div>
    </div>
  )
}
