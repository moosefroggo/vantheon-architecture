"use client"

import { useSyncExternalStore } from "react"

/**
 * Which Paper portfolio is running Live, per champion. Only one portfolio can be
 * Live at a time. Lives outside the per-route workspace state so it survives
 * navigation between Draft, Paper and Live, and persists across reloads.
 *
 * undefined = no choice made yet (use the demo default), null = nothing is Live.
 */
const PREFIX = "vantheon-live-portfolio:"
const listeners = new Set<() => void>()

function read(championId: string): string | null | undefined {
  try {
    const value = window.localStorage.getItem(PREFIX + championId)
    if (value === null) return undefined
    return value === "none" ? null : value
  } catch {
    return undefined
  }
}

export function setLivePortfolioChoice(championId: string, portfolioId: string | null) {
  try {
    window.localStorage.setItem(PREFIX + championId, portfolioId ?? "none")
  } catch {
    // Storage unavailable: the choice simply won't persist.
  }
  listeners.forEach((listener) => listener())
}

export function useLivePortfolioChoice(championId: string) {
  return useSyncExternalStore<string | null | undefined>(
    (listener) => {
      listeners.add(listener)
      window.addEventListener("storage", listener)
      return () => {
        listeners.delete(listener)
        window.removeEventListener("storage", listener)
      }
    },
    () => read(championId),
    () => undefined,
  )
}
