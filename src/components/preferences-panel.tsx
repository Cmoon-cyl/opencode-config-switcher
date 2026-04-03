"use client"

import { useState } from "react"

import { Settings2 } from "lucide-react"

import { LanguageSwitcherInner } from "@/components/language-switcher"
import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function PreferencesPanel() {
  const { messages } = useUiLanguage()
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-5 left-5 z-30">
      <Button type="button" variant="outline" className="rounded-full border-stone-200 bg-white/92 px-4 shadow-lg backdrop-blur-sm" onClick={() => setOpen(true)}>
        <Settings2 className="size-4" />
        {messages.preferences.trigger}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-[1.5rem]">
          <DialogHeader>
            <DialogTitle>{messages.preferences.title}</DialogTitle>
            <DialogDescription>{messages.preferences.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="text-sm font-medium text-stone-700">{messages.preferences.languageLabel}</div>
            <LanguageSwitcherInner onSelect={() => setOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
