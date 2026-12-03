import { createContext, useContext } from 'react'

export const DogeRushContext = createContext(null)

export function useDogeRush() {
  const ctx = useContext(DogeRushContext)
  if (!ctx) throw new Error('useDogeRush must be used inside DogeRushProvider')
  return ctx
}
