"use client"

import dynamic from "next/dynamic"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { ProfileDocument } from "@/lib/config/types"

const MonacoEditor = dynamic(() => import("@monaco-editor/react").then((mod) => mod.default), {
  ssr: false,
  loading: () => <div className="h-[480px] rounded-2xl border border-stone-200 bg-stone-50" />,
})

export function ProfileEditor({
  profile,
  draft,
  onChange,
  onFormat,
}: {
  profile: ProfileDocument | null
  draft: string
  onChange: (value: string) => void
  onFormat: () => void
}) {
  const { messages } = useUiLanguage()

  if (!profile) {
    return (
      <Card className="border-dashed bg-white/70">
        <CardContent className="pt-6 text-sm text-stone-500">{messages.editor.empty}</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <Button type="button" variant="outline" onClick={onFormat}>
          {messages.editor.format}
        </Button>
      </div>
      <div className="overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white shadow-sm">
        <MonacoEditor
          height="520px"
          defaultLanguage="json"
          language="json"
          value={draft}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: "on",
            glyphMargin: false,
            folding: true,
          }}
          onChange={(value) => onChange(value ?? "")}
          theme="vs-light"
        />
      </div>
    </div>
  )
}
