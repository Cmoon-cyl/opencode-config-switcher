export type ProfileSource = "manual" | "live-import" | "file-upload"

export type LiveStatus = "missing" | "matching" | "drifted" | "untracked"

export interface ValidationIssue {
  path: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  issues: ValidationIssue[]
}

export interface ProfileMetadata {
  id: string
  name: string
  note: string
  fileName: string
  source: ProfileSource
  createdAt: string
  updatedAt: string
  lastActivatedAt: string | null
}

export interface ProfileDocument extends ProfileMetadata {
  content: string
  topLevelKeys: string[]
  validation: ValidationResult
}

export interface LiveState {
  status: LiveStatus
  path: string
  matchedProfileId: string | null
  message: string
  content?: string
}

export interface AppState {
  profiles: ProfileDocument[]
  live: LiveState
  activeProfileId?: string | null
  preferences: AppPreferences
}

export type LiveConfigPathMode = "default" | "directory" | "file"

export interface LiveConfigPathPreference {
  mode: LiveConfigPathMode
  directory?: string
  filePath?: string
}

export interface AppPreferences {
  liveConfig: LiveConfigPathPreference
}

export interface CreateProfileInput {
  name: string
  note: string
  content: string
  source: ProfileSource
}

export interface UpdateProfileInput {
  name: string
  note: string
  content: string
}

export interface StoredIndex {
  activeProfileId: string | null
  profiles: ProfileMetadata[]
  preferences: AppPreferences
}
