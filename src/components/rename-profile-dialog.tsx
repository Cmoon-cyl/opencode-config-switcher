"use client"

import { useUiLanguage } from "@/components/providers/ui-language-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export function RenameProfileDialog({
  open,
  value,
  onOpenChange,
  onValueChange,
  onConfirm,
}: {
  open: boolean
  value: string
  onOpenChange: (value: boolean) => void
  onValueChange: (value: string) => void
  onConfirm: (name: string) => Promise<void>
}) {
  const { messages } = useUiLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle>{messages.overview.renameTitle}</DialogTitle>
          <DialogDescription>{messages.overview.renameDescription}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-700" htmlFor="rename-profile-input">
            {messages.overview.profileName}
          </label>
          <Input id="rename-profile-input" value={value} onChange={(event) => onValueChange(event.target.value)} />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {messages.overview.cancel}
          </Button>
          <Button type="button" onClick={() => void onConfirm(value)} disabled={!value.trim()}>
            {messages.overview.saveName}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
