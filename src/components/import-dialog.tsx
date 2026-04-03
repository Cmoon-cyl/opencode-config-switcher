"use client"

import { useRef } from "react"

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

export function ImportDialog({
  open,
  onOpenChange,
  onImportLive,
  onUpload,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  onImportLive: () => Promise<void>
  onUpload: (file: File) => Promise<void>
}) {
  const { messages } = useUiLanguage()
  const inputRef = useRef<HTMLInputElement | null>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle>{messages.importDialog.title}</DialogTitle>
          <DialogDescription>{messages.importDialog.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Button type="button" className="w-full" variant="outline" onClick={() => void onImportLive()}>
            {messages.importDialog.importLive}
          </Button>

          <div className="space-y-2">
            <Input
              ref={inputRef}
              type="file"
              accept=".json,.jsonc,application/json,text/plain"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) {
                  void onUpload(file)
                }
              }}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {messages.importDialog.close}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
