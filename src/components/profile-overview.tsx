"use client"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProfileDocument } from "@/lib/config/types"

export function ProfileOverview({
  profile,
  onRename,
  onDelete,
}: {
  profile: ProfileDocument | null
  onRename: () => void
  onDelete: () => void
}) {
  const { messages } = useUiLanguage()

  if (!profile) {
    return (
      <Card className="border-dashed bg-white/70">
        <CardContent className="pt-6 text-sm text-stone-500">{messages.overview.empty}</CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-none bg-white/80 shadow-sm ring-1 ring-stone-200/80">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle>{profile.name}</CardTitle>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={onRename}>
            {messages.overview.rename}
          </Button>
          <Button type="button" variant="destructive" onClick={onDelete}>
            {messages.overview.delete}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm text-stone-600 md:grid-cols-2">
        <div>
          <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">{messages.overview.note}</div>
          <p className="mt-1">{profile.note || messages.overview.noNote}</p>
        </div>
        <div>
          <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">{messages.overview.source}</div>
          <p className="mt-1">{profile.source}</p>
        </div>
        <div>
          <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">{messages.overview.keys}</div>
          <p className="mt-1 font-mono text-xs">{profile.topLevelKeys.join(", ") || messages.overview.none}</p>
        </div>
        <div>
          <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">{messages.overview.validation}</div>
          <p className="mt-1">{profile.validation.valid ? messages.overview.valid : messages.overview.issues(profile.validation.issues.length)}</p>
        </div>
      </CardContent>
    </Card>
  )
}
