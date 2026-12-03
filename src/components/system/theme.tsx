"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"

export type ThemePreference = "light" | "dark" | "system"

const STORAGE_KEY = "vantheon-theme"
const listeners = new Set<() => void>()

/** Inline script run before paint so the first frame already has the right theme. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`

function readPreference(): ThemePreference {
  const value = window.localStorage.getItem(STORAGE_KEY)
  return value === "light" || value === "dark" ? value : "system"
}

function apply(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  const onSystemChange = () => {
    apply(readPreference())
    listener()
  }
  media.addEventListener("change", onSystemChange)
  return () => {
    listeners.delete(listener)
    media.removeEventListener("change", onSystemChange)
  }
}

function setPreference(preference: ThemePreference) {
  window.localStorage.setItem(STORAGE_KEY, preference)
  apply(preference)
  listeners.forEach((listener) => listener())
}

const ORDER: ThemePreference[] = ["light", "dark", "system"]
const ICONS = { light: Sun, dark: Moon, system: Monitor }

/** Cycles light -> dark -> system. */
export function ThemeToggle() {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribe,
    readPreference,
    () => "system",
  )
  const Icon = ICONS[preference]
  const next = ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length]

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Theme: ${preference}. Switch to ${next}`}
      title={`Theme: ${preference}`}
      onClick={() => setPreference(next)}
    >
      <Icon />
    </Button>
  )
}
