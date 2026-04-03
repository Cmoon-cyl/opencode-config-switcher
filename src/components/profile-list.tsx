"use client"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { ProfileDocument } from "@/lib/config/types"

export function ProfileList({
  profiles,
  query,
  selectedId,
  activeProfileId,
  onQueryChange,
  onSelect,
}: {
  profiles: ProfileDocument[]
  query: string
  selectedId: string | null
  activeProfileId?: string | null
  onQueryChange: (value: string) => void
  onSelect: (id: string) => void
}) {
  const { messages } = useUiLanguage()
  const filtered = profiles.filter((profile) => {
    const haystack = `${profile.name} ${profile.note}`.toLowerCase()
    return haystack.includes(query.trim().toLowerCase())
  })

  return (
    <div className="flex h-full flex-col gap-4 rounded-[1.75rem] border border-stone-200/70 bg-white/85 p-4 shadow-sm">
      <div className="space-y-2">
        <div className="text-xs font-semibold tracking-[0.24em] text-stone-500 uppercase">{messages.profileList.title}</div>
        <Input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={messages.profileList.searchPlaceholder} />
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
        {filtered.map((profile) => (
          <button
            key={profile.id}
            type="button"
            onClick={() => onSelect(profile.id)}
            className={cn(
              "w-full rounded-2xl border px-3 py-3 text-left transition-colors",
              profile.id === selectedId
                ? "border-sky-300 bg-sky-50/80"
                : "border-stone-200 bg-stone-50/80 hover:bg-stone-100",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-stone-900">{profile.name}</div>
                <div className="mt-1 line-clamp-1 text-xs text-stone-500">{profile.note || "No note"}</div>
              </div>
              {profile.id === activeProfileId ? <Badge variant="secondary">{messages.profileList.active}</Badge> : null}
            </div>
          </button>
        ))}
        {filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-stone-200 p-4 text-sm text-stone-500">{messages.profileList.empty}</div> : null}
      </div>
    </div>
  )
}
