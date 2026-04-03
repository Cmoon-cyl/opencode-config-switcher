"use client"

import { Button } from "@/components/ui/button"
import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { cn } from "@/lib/utils"

export function LanguageSwitcher() {
  return <LanguageSwitcherInner />
}

export function LanguageSwitcherInner({ onSelect }: { onSelect?: () => void } = {}) {
  const { locale, setLocale, messages } = useUiLanguage()

  return (
    <div className="inline-flex rounded-full border border-stone-200 bg-stone-50/90 p-1 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        className={cn("rounded-full px-3 text-xs", locale === "en" && "bg-white text-stone-950 shadow-sm")}
        onClick={() => {
          setLocale("en")
          onSelect?.()
        }}
      >
        {messages.language.en}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className={cn("rounded-full px-3 text-xs", locale === "zh-CN" && "bg-white text-stone-950 shadow-sm")}
        onClick={() => {
          setLocale("zh-CN")
          onSelect?.()
        }}
      >
        {messages.language.zh}
      </Button>
    </div>
  )
}
