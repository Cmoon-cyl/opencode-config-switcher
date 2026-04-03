"use client"

import { useMemo, useState, useTransition } from "react"

import { ApplyDialog } from "@/components/apply-dialog"
import { DeleteProfileDialog } from "@/components/delete-profile-dialog"
import { HeaderBar } from "@/components/header-bar"
import { ImportDialog } from "@/components/import-dialog"
import { PreferencesPanel } from "@/components/preferences-panel"
import { UiLanguageProvider, useUiLanguage } from "@/components/providers/ui-language-provider"
import { RenameProfileDialog } from "@/components/rename-profile-dialog"
import { LiveStatusStrip } from "@/components/live-status-strip"
import { ProfileDiff } from "@/components/profile-diff"
import { ProfileEditor } from "@/components/profile-editor"
import { ProfileList } from "@/components/profile-list"
import { ProfileOverview } from "@/components/profile-overview"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatConfigText } from "@/lib/config/jsonc"
import type { AppState } from "@/lib/config/types"

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) {
    throw new Error(await response.text())
  }
  return response.json() as Promise<T>
}

export function AppShell({ initialState }: { initialState: AppState }) {
  return (
    <UiLanguageProvider>
      <AppShellContent initialState={initialState} />
    </UiLanguageProvider>
  )
}

function AppShellContent({ initialState }: { initialState: AppState }) {
  const { messages } = useUiLanguage()
  const [state, setState] = useState(initialState)
  const [selectedId, setSelectedId] = useState<string | null>(initialState.profiles[0]?.id ?? null)
  const [draft, setDraft] = useState(initialState.profiles[0]?.content ?? "")
  const [activeTab, setActiveTab] = useState<"overview" | "editor" | "diff">("overview")
  const [query, setQuery] = useState("")
  const [importOpen, setImportOpen] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [renameDraft, setRenameDraft] = useState(initialState.profiles[0]?.name ?? "")
  const [isPending, startTransition] = useTransition()

  const selectedProfile = useMemo(
    () => state.profiles.find((profile) => profile.id === selectedId) ?? null,
    [selectedId, state.profiles],
  )

  async function refreshState() {
    const response = await fetch("/api/state")
    const nextState = (await response.json()) as AppState
    setState(nextState)
    if (!selectedId && nextState.profiles[0]) {
      setSelectedId(nextState.profiles[0].id)
      setDraft(nextState.profiles[0].content)
    }
  }

  function handleSave() {
    if (!selectedProfile) {
      return
    }

    startTransition(() => {
      void fetch(`/api/profiles/${selectedProfile.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedProfile.name,
          note: selectedProfile.note,
          content: draft,
        }),
      }).then(() => refreshState())
    })
  }

  async function handleRename(nextName: string) {
    if (!selectedProfile) {
      return
    }

    const response = await fetch(`/api/profiles/${selectedProfile.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nextName,
        note: selectedProfile.note,
        content: selectedProfile.content,
      }),
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    const updated = (await response.json()) as AppState["profiles"][number]
    setState((current) => ({
      ...current,
      profiles: current.profiles.map((profile) => (profile.id === updated.id ? updated : profile)),
    }))
    setRenameOpen(false)
  }

  async function handleDelete() {
    if (!selectedProfile) {
      return
    }

    const response = await fetch(`/api/profiles/${selectedProfile.id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    setState((current) => {
      const nextProfiles = current.profiles.filter((profile) => profile.id !== selectedProfile.id)
      return {
        ...current,
        profiles: nextProfiles,
        activeProfileId: current.activeProfileId === selectedProfile.id ? null : current.activeProfileId,
      }
    })

    setSelectedId((currentId) => {
      if (currentId !== selectedProfile.id) {
        return currentId
      }

      const remaining = state.profiles.filter((profile) => profile.id !== selectedProfile.id)
      const nextSelected = remaining[0]?.id ?? null
      setDraft(remaining[0]?.content ?? "")
      return nextSelected
    })
    setDeleteOpen(false)
  }

  async function handleSavePreferences(preferences: AppState["preferences"]) {
    const response = await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preferences),
    })

    if (!response.ok) {
      throw new Error(await response.text())
    }

    const nextState = (await response.json()) as AppState
    setState(nextState)
  }

  async function handleApply() {
    if (!selectedProfile) {
      return
    }

    await new Promise<void>((resolve) => {
      startTransition(() => {
        void postJson(`/api/profiles/${selectedProfile.id}/apply`).then(async () => {
          setApplyOpen(false)
          await refreshState()
          resolve()
        })
      })
    })
  }

  async function handleImportLive() {
    await postJson("/api/import/live", {
      name: `Imported ${new Date().toLocaleString()}`,
      note: "Imported from current live config",
    })
    setImportOpen(false)
    await refreshState()
  }

  async function handleUpload(file: File) {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("name", file.name.replace(/\.(jsonc?|txt)$/i, ""))
    formData.append("note", "Uploaded from local file")

    const response = await fetch("/api/import/file", {
      method: "POST",
      body: formData,
    })
    if (!response.ok) {
      throw new Error(await response.text())
    }
    setImportOpen(false)
    await refreshState()
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.10),_transparent_32%),linear-gradient(180deg,_#fbf8f2_0%,_#f6f3ee_100%)] px-4 py-6 text-stone-900 md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-4">
        <HeaderBar onImport={() => setImportOpen(true)} onSave={handleSave} onApply={() => setApplyOpen(true)} disabled={!selectedProfile || isPending} messages={messages} />
        <LiveStatusStrip live={state.live} />

        <div className="grid min-h-[720px] gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ProfileList
            profiles={state.profiles}
            query={query}
            selectedId={selectedId}
            activeProfileId={state.activeProfileId}
            onQueryChange={setQuery}
            onSelect={(id) => {
              setSelectedId(id)
              const profile = state.profiles.find((entry) => entry.id === id)
              setDraft(profile?.content ?? "")
            }}
          />

          <div className="rounded-[1.75rem] border border-stone-200/80 bg-white/78 p-4 shadow-sm backdrop-blur-sm md:p-5">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "overview" | "editor" | "diff")} className="gap-4">
              <TabsList variant="line" aria-label="Workspace tabs">
                <TabsTrigger value="overview">{messages.tabs.overview}</TabsTrigger>
                <TabsTrigger value="editor">{messages.tabs.editor}</TabsTrigger>
                <TabsTrigger value="diff">{messages.tabs.diff}</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <ProfileOverview
                  profile={selectedProfile}
                  onRename={() => {
                    setRenameDraft(selectedProfile?.name ?? "")
                    setRenameOpen(true)
                  }}
                  onDelete={() => setDeleteOpen(true)}
                />
              </TabsContent>
              <TabsContent value="editor">
                <ProfileEditor profile={selectedProfile} draft={draft} onChange={setDraft} onFormat={() => setDraft((current) => formatConfigText(current))} />
              </TabsContent>
              <TabsContent value="diff">
                <ProfileDiff profile={selectedProfile} live={state.live} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <ImportDialog open={importOpen} onOpenChange={setImportOpen} onImportLive={handleImportLive} onUpload={handleUpload} />
      <ApplyDialog open={applyOpen} onOpenChange={setApplyOpen} profile={selectedProfile} onConfirm={handleApply} />
      <RenameProfileDialog open={renameOpen} onOpenChange={setRenameOpen} value={renameDraft} onValueChange={setRenameDraft} onConfirm={handleRename} />
      <DeleteProfileDialog open={deleteOpen} onOpenChange={setDeleteOpen} profileName={selectedProfile?.name ?? ""} onConfirm={handleDelete} />
      <PreferencesPanel preferences={state.preferences} currentPath={state.live.path} onSave={handleSavePreferences} />
    </div>
  )
}
