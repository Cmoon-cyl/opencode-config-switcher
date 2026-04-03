export type UiLocale = "en" | "zh-CN"

export interface UiMessages {
  locale: string
  header: {
    eyebrow: string
    title: string
    import: string
    save: string
    apply: string
  }
  preferences: {
    trigger: string
    title: string
    description: string
    languageLabel: string
    configPathLabel: string
    defaultMode: string
    directoryMode: string
    fileMode: string
    directoryLabel: string
    fileLabel: string
    save: string
  }
  tabs: {
    overview: string
    editor: string
    diff: string
  }
  profileList: {
    title: string
    searchPlaceholder: string
    empty: string
    active: string
  }
  live: {
    title: string
    missing: string
    matching: string
    drifted: string
    untracked: string
  }
  overview: {
    empty: string
    note: string
    noNote: string
    source: string
    keys: string
    none: string
    validation: string
    valid: string
    issues: (count: number) => string
    rename: string
    delete: string
    profileName: string
    saveName: string
    cancel: string
    renameTitle: string
    renameDescription: string
    deleteTitle: string
    deleteDescription: string
    deleteConfirm: string
  }
  editor: {
    empty: string
    format: string
  }
  diff: {
    empty: string
    description: string
  }
  importDialog: {
    title: string
    description: string
    importLive: string
    close: string
  }
  applyDialog: {
    title: string
    description: string
    empty: string
    confirm: string
    cancel: string
    summary: (name: string) => string
  }
  language: {
    en: string
    zh: string
  }
}
