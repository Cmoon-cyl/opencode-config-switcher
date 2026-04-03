"use client"

import { createContext, useContext, useMemo, useSyncExternalStore } from "react"

import { messages } from "@/lib/i18n/messages"
import type { UiLocale, UiMessages } from "@/lib/i18n/types"

const STORAGE_KEY = "opencode-config-switcher.ui-locale"

function getStoredLocale(): UiLocale {
  if (typeof window === "undefined") {
    return "en"
  }

  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === "zh-CN" ? "zh-CN" : "en"
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {}
  }

  const handler = () => callback()
  window.addEventListener("storage", handler)
  window.addEventListener("opencode-ui-locale", handler as EventListener)
  return () => {
    window.removeEventListener("storage", handler)
    window.removeEventListener("opencode-ui-locale", handler as EventListener)
  }
}

const UiLanguageContext = createContext<{
  locale: UiLocale
  setLocale: (locale: UiLocale) => void
  messages: UiMessages
} | null>(null)

export function UiLanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore<UiLocale>(subscribe, getStoredLocale, () => "en")

  const setLocale = (nextLocale: UiLocale) => {
    window.localStorage.setItem(STORAGE_KEY, nextLocale)
    window.dispatchEvent(new Event("opencode-ui-locale"))
  }

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      messages: messages[locale],
    }),
    [locale],
  )

  return <UiLanguageContext.Provider value={value}>{children}</UiLanguageContext.Provider>
}

export function useUiLanguage() {
  const context = useContext(UiLanguageContext)
  if (!context) {
    throw new Error("useUiLanguage must be used within UiLanguageProvider")
  }
  return context
}
