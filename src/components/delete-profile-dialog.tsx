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

export function DeleteProfileDialog({
  open,
  profileName,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  profileName: string
  onOpenChange: (value: boolean) => void
  onConfirm: () => Promise<void>
}) {
  const { messages } = useUiLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle>{messages.overview.deleteTitle}</DialogTitle>
          <DialogDescription>{messages.overview.deleteDescription}</DialogDescription>
        </DialogHeader>
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{profileName}</div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {messages.overview.cancel}
          </Button>
          <Button type="button" variant="destructive" onClick={() => void onConfirm()}>
            {messages.overview.deleteConfirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
