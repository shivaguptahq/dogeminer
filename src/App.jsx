import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { DogeRushProvider } from './context/DogeRushContext'
import { useDogeRush } from './context/useDogeRush'
import { buildWeeklyLeaderboardEntries } from './data/leaderboardDemo'
import { SplashScreen } from './components/SplashScreen'
import { HomeScreen } from './components/HomeScreen'
import { MiningUpgradesScreen } from './components/MiningUpgradesScreen'
import { SpinScreen } from './components/SpinScreen'
import { LeaderboardScreen } from './components/LeaderboardScreen'
import { GamesScreen } from './components/GamesScreen'
import { WalletScreen } from './components/WalletScreen'
import { BottomNavigation } from './components/BottomNavigation'
import { ProfileModal } from './components/ProfileModal'

function DogeRushShell() {
  const {
    tgInfo,
    balance,
    virtualCoinBalance,
    rigStats,
    hardwareUpgradeLevels,
    gameLimits,
    quizStatus,
    transactions,
    withdrawals,
    weeklyLeaderboardEarned,
    availableSpins,
  } = useDogeRush()
  const [showSplash, setShowSplash] = useState(true)
  const [activeTab, setActiveTab] = useState('home')
  const [showUpgrades, setShowUpgrades] = useState(false)
  const [modalMode, setModalMode] = useState(null)

  const isContextReady = useMemo(
    () =>
      Boolean(
        tgInfo &&
          rigStats &&
          hardwareUpgradeLevels &&
          gameLimits &&
          quizStatus &&
          Array.isArray(transactions) &&
          Array.isArray(withdrawals) &&
          typeof balance === 'number' &&
          typeof virtualCoinBalance === 'number'
      ),
    [
      tgInfo,
      rigStats,
      hardwareUpgradeLevels,
      gameLimits,
      quizStatus,
      transactions,
      withdrawals,
      balance,
      virtualCoinBalance,
    ]
  )

  // Warm leaderboard entries during initial splash mount without blocking UI
  useEffect(() => {
    buildWeeklyLeaderboardEntries({
      currentUsername: tgInfo?.username,
      currentWeeklyDoge: weeklyLeaderboardEarned,
    })
  }, [tgInfo?.username, weeklyLeaderboardEarned])

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false)
  }, [])

  const isHome = activeTab === 'home' && !showUpgrades

  return (
    <div className="min-h-screen w-full bg-[#DCD4FC] text-[#181433] sm:flex sm:justify-center">
      {showSplash && (
        <SplashScreen isContextReady={isContextReady} onComplete={handleSplashComplete} />
      )}

      {/* Mobile-First Light Fintech Shell */}
      <div
        className={`fintech-canvas relative flex w-full max-w-[440px] flex-col sm:border-x sm:border-white/70 sm:shadow-2xl ${
          isHome ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
        }`}
      >
        <main
          className={`flex-1 pt-safe no-scrollbar ${
            isHome
              ? 'overflow-hidden pb-[74px] pt-2'
              : showUpgrades
                ? 'overflow-y-auto px-4 pb-8 pt-2'
                : 'overflow-y-auto px-4 pb-28 pt-3'
          }`}
        >
          {showUpgrades ? (
            <MiningUpgradesScreen onBack={() => setShowUpgrades(false)} />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  onOpenModal={setModalMode}
                  onOpenUpgrades={() => setShowUpgrades(true)}
                />
              )}
              {activeTab === 'spin' && <SpinScreen />}
              {activeTab === 'leaderboard' && <LeaderboardScreen />}
              {activeTab === 'games' && <GamesScreen />}
              {activeTab === 'wallet' && <WalletScreen />}
            </>
          )}
        </main>

        {!showUpgrades && (
          <BottomNavigation
            activeTab={activeTab}
            onChange={setActiveTab}
            availableSpins={availableSpins}
          />
        )}

        <ProfileModal mode={modalMode} onClose={() => setModalMode(null)} />
      </div>
    </div>
  )
}

export function App() {
  return (
    <DogeRushProvider>
      <DogeRushShell />
    </DogeRushProvider>
  )
}

export default App
