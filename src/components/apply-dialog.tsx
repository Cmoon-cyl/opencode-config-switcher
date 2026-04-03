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
import type { ProfileDocument } from "@/lib/config/types"

export function ApplyDialog({
  open,
  onOpenChange,
  profile,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  profile: ProfileDocument | null
  onConfirm: () => Promise<void>
}) {
  const { messages } = useUiLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle>{messages.applyDialog.title}</DialogTitle>
          <DialogDescription>{messages.applyDialog.description}</DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
          {profile ? messages.applyDialog.summary(profile.name) : messages.applyDialog.empty}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {messages.applyDialog.cancel}
          </Button>
          <Button type="button" onClick={() => void onConfirm()} disabled={!profile}>
            {messages.applyDialog.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
