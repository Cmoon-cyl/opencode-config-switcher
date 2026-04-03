"use client"

import { useState } from "react"

import { Settings2 } from "lucide-react"

import { LanguageSwitcherInner } from "@/components/language-switcher"
import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { AppPreferences, LiveConfigPathMode } from "@/lib/config/types"

export function PreferencesPanel({
  preferences,
  currentPath,
  onSave,
}: {
  preferences: AppPreferences
  currentPath: string
  onSave: (preferences: AppPreferences) => Promise<void>
}) {
  const { messages } = useUiLanguage()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<LiveConfigPathMode>(preferences.liveConfig.mode)
  const [directory, setDirectory] = useState(preferences.liveConfig.directory ?? "")
  const [filePath, setFilePath] = useState(preferences.liveConfig.filePath ?? "")

  const previewPath =
    mode === "directory"
      ? `${directory.replace(/[\\/]$/, "")}${directory ? "/opencode.json" : ""}`
      : mode === "file"
        ? filePath
        : currentPath

  return (
    <div className="fixed bottom-5 left-5 z-30">
      <Button type="button" variant="outline" className="rounded-full border-stone-200 bg-white/92 px-4 shadow-lg backdrop-blur-sm" onClick={() => setOpen(true)}>
        <Settings2 className="size-4" />
        {messages.preferences.trigger}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100vw-2rem)] rounded-[1.5rem] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{messages.preferences.title}</DialogTitle>
            <DialogDescription>{messages.preferences.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="text-sm font-medium text-stone-700">{messages.preferences.languageLabel}</div>
            <LanguageSwitcherInner onSelect={() => setOpen(false)} />
          </div>
          <Separator />
          <div className="space-y-4">
            <div className="text-sm font-medium text-stone-700">{messages.preferences.configPathLabel}</div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" className="min-w-[96px] flex-1" variant={mode === "default" ? "default" : "outline"} onClick={() => setMode("default")}>{messages.preferences.defaultMode}</Button>
              <Button type="button" className="min-w-[96px] flex-1" variant={mode === "directory" ? "default" : "outline"} onClick={() => setMode("directory")}>{messages.preferences.directoryMode}</Button>
              <Button type="button" className="min-w-[96px] flex-1" variant={mode === "file" ? "default" : "outline"} onClick={() => setMode("file")}>{messages.preferences.fileMode}</Button>
            </div>
            {mode === "directory" ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700" htmlFor="config-directory-input">
                  {messages.preferences.directoryLabel}
                </label>
                <Input id="config-directory-input" value={directory} onChange={(event) => setDirectory(event.target.value)} />
              </div>
            ) : null}
            {mode === "file" ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-stone-700" htmlFor="config-file-input">
                  {messages.preferences.fileLabel}
                </label>
                <Input id="config-file-input" value={filePath} onChange={(event) => setFilePath(event.target.value)} />
              </div>
            ) : null}
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-xs leading-5 break-all text-stone-600">{previewPath || currentPath}</div>
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                void onSave({
                  liveConfig: {
                    mode,
                    directory,
                    filePath,
                  },
                }).then(() => setOpen(false))
              }}
            >
              {messages.preferences.save}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
