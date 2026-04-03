import { Button } from "@/components/ui/button"
import type { UiMessages } from "@/lib/i18n/types"

export function HeaderBar({
  onImport,
  onSave,
  onApply,
  disabled,
  messages,
}: {
  onImport: () => void
  onSave: () => void
  onApply: () => void
  disabled: boolean
  messages: UiMessages
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.75rem] border border-stone-200/80 bg-white/85 p-5 shadow-sm md:flex-row md:items-center md:justify-between">
      <div>
        <div className="text-xs font-semibold tracking-[0.28em] text-stone-500 uppercase">{messages.header.eyebrow}</div>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">{messages.header.title}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onImport}>
          {messages.header.import}
        </Button>
        <Button type="button" variant="outline" onClick={onSave} disabled={disabled}>
          {messages.header.save}
        </Button>
        <Button type="button" onClick={onApply} disabled={disabled}>
          {messages.header.apply}
        </Button>
      </div>
    </div>
  )
}
