"use client"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { LiveState } from "@/lib/config/types"

const variantMap = {
  missing: "outline",
  matching: "default",
  drifted: "destructive",
  untracked: "secondary",
} as const

export function LiveStatusStrip({ live }: { live: LiveState }) {
  const { messages } = useUiLanguage()

  const liveMessage = {
    missing: messages.live.missing,
    matching: messages.live.matching,
    drifted: messages.live.drifted,
    untracked: messages.live.untracked,
  }[live.status]

  return (
    <Card className="border-none bg-white/80 shadow-sm ring-1 ring-stone-200/80 backdrop-blur-sm">
      <CardContent className="flex flex-col gap-3 pt-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">
            {messages.live.title}
          </div>
          <div className="font-mono text-xs text-stone-600">{live.path}</div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={variantMap[live.status]}>{live.status}</Badge>
          <p className="text-sm text-stone-600">{liveMessage}</p>
        </div>
      </CardContent>
    </Card>
  )
}
