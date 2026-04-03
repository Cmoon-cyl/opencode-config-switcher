"use client"

import dynamic from "next/dynamic"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Card, CardContent } from "@/components/ui/card"
import type { LiveState, ProfileDocument } from "@/lib/config/types"

const DiffEditor = dynamic(() => import("@monaco-editor/react").then((mod) => mod.DiffEditor), {
  ssr: false,
  loading: () => <div className="h-[480px] rounded-2xl border border-stone-200 bg-stone-50" />,
})

export function ProfileDiff({ profile, live }: { profile: ProfileDocument | null; live: LiveState }) {
  const { messages } = useUiLanguage()

  if (!profile) {
    return (
      <Card className="border-dashed bg-white/70">
        <CardContent className="pt-6 text-sm text-stone-500">{messages.diff.empty}</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-600">{messages.diff.description}</p>
      <div className="overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white shadow-sm">
        <DiffEditor
          height="520px"
          language="json"
          original={live.content ?? ""}
          modified={profile.content}
          theme="vs-light"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            renderSideBySide: true,
          }}
        />
      </div>
    </div>
  )
}
