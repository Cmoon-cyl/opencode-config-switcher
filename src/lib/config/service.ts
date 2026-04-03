import { randomUUID } from "node:crypto"

import { APP_NAME, buildLiveConfigPath } from "@/lib/config/constants"
import { normalizeConfigText, parseConfigText, summarizeTopLevelKeys } from "@/lib/config/jsonc"
import { validateConfigDocument } from "@/lib/config/schema"
import {
  backupLiveConfig,
  deleteProfileContent,
  readIndex,
  readLiveConfig,
  readProfileContent,
  sortProfiles,
  writeIndex,
  writeLiveConfig,
  writeProfileContent,
} from "@/lib/config/storage"
import type {
  AppState,
  AppPreferences,
  CreateProfileInput,
  LiveState,
  ProfileDocument,
  ProfileMetadata,
  UpdateProfileInput,
  ValidationResult,
} from "@/lib/config/types"

function assertParsable(content: string) {
  const parsed = parseConfigText(content)
  if (!parsed.ok) {
    throw new Error(parsed.errors[0]?.message ?? "Invalid JSONC")
  }
  return parsed.data
}

async function buildValidation(content: string): Promise<ValidationResult> {
  const parsed = parseConfigText(content)
  if (!parsed.ok) {
    return {
      valid: false,
      issues: parsed.errors,
    }
  }

  return validateConfigDocument(parsed.data)
}

async function hydrateProfile(profile: ProfileMetadata): Promise<ProfileDocument> {
  const content = await readProfileContent(profile.fileName)
  const parsed = parseConfigText(content)
  const validation = await buildValidation(content)

  return {
    ...profile,
    content,
    topLevelKeys: parsed.ok ? summarizeTopLevelKeys(parsed.data) : [],
    validation,
  }
}

async function getHydratedProfiles() {
  const index = await readIndex()
  const profiles = sortProfiles(index.profiles)
  return {
    activeProfileId: index.activeProfileId,
    profiles: await Promise.all(profiles.map(hydrateProfile)),
  }
}

function buildLiveMessage(status: LiveState["status"]) {
  switch (status) {
    case "missing":
      return "No live config found yet."
    case "matching":
      return "Live config matches a saved profile."
    case "drifted":
      return "Live config drifted from the last applied profile."
    default:
      return "Live config is not tracked by the profile library."
  }
}

function resolveLiveConfigPath(preferences: AppPreferences) {
  const fromEnv = process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
  if (fromEnv) {
    return fromEnv
  }

  return buildLiveConfigPath(preferences.liveConfig)
}

export async function getAppState(): Promise<AppState> {
  const { profiles, activeProfileId } = await getHydratedProfiles()
  const index = await readIndex()
  const liveConfigPath = resolveLiveConfigPath(index.preferences)

  try {
    const liveContent = await readLiveConfig(liveConfigPath)
    const liveNormalized = normalizeConfigText(liveContent)
    const matchedProfile = profiles.find((profile) => normalizeConfigText(profile.content) === liveNormalized)

    const status: LiveState["status"] = matchedProfile
      ? "matching"
      : activeProfileId
        ? "drifted"
        : "untracked"

    return {
      profiles,
      activeProfileId,
      live: {
        status,
        path: liveConfigPath,
        matchedProfileId: matchedProfile?.id ?? null,
        message: buildLiveMessage(status),
        content: liveContent,
      },
      preferences: index.preferences,
    }
  } catch {
    return {
      profiles,
      activeProfileId,
      live: {
        status: "missing",
        path: liveConfigPath,
        matchedProfileId: null,
        message: buildLiveMessage("missing"),
      },
      preferences: index.preferences,
    }
  }
}

export async function updateAppPreferences(preferences: AppPreferences) {
  const index = await readIndex()
  index.preferences = preferences
  await writeIndex(index)
  return getAppState()
}

export async function createProfile(input: CreateProfileInput) {
  assertParsable(input.content)

  const now = new Date().toISOString()
  const id = randomUUID()
  const metadata: ProfileMetadata = {
    id,
    name: input.name,
    note: input.note,
    source: input.source,
    fileName: `${id}.jsonc`,
    createdAt: now,
    updatedAt: now,
    lastActivatedAt: null,
  }

  const index = await readIndex()
  index.profiles.push(metadata)
  await writeProfileContent(metadata.fileName, input.content)
  await writeIndex(index)
  return hydrateProfile(metadata)
}

export async function updateProfile(id: string, input: UpdateProfileInput) {
  assertParsable(input.content)

  const index = await readIndex()
  const profile = index.profiles.find((entry) => entry.id === id)

  if (!profile) {
    throw new Error(`Profile ${id} not found`)
  }

  profile.name = input.name
  profile.note = input.note
  profile.updatedAt = new Date().toISOString()

  await writeProfileContent(profile.fileName, input.content)
  await writeIndex(index)
  return hydrateProfile(profile)
}

export async function deleteProfile(id: string) {
  const index = await readIndex()
  const profile = index.profiles.find((entry) => entry.id === id)

  if (!profile) {
    return
  }

  index.profiles = index.profiles.filter((entry) => entry.id !== id)
  if (index.activeProfileId === id) {
    index.activeProfileId = null
  }

  await deleteProfileContent(profile.fileName)
  await writeIndex(index)
}

export async function getProfile(id: string) {
  const index = await readIndex()
  const profile = index.profiles.find((entry) => entry.id === id)
  if (!profile) {
    throw new Error(`Profile ${id} not found`)
  }
  return hydrateProfile(profile)
}

export async function findProfilesByNameOrId(value: string) {
  const state = await getAppState()
  const byId = state.profiles.filter((profile) => profile.id === value)
  if (byId.length) {
    return byId
  }

  return state.profiles.filter((profile) => profile.name === value)
}

export async function importLiveProfile(name: string, note: string) {
  const index = await readIndex()
  const content = await readLiveConfig(resolveLiveConfigPath(index.preferences))
  return createProfile({
    name,
    note,
    content,
    source: "live-import",
  })
}

export async function importUploadedProfile(name: string, note: string, content: string) {
  return createProfile({
    name,
    note,
    content,
    source: "file-upload",
  })
}

export async function applyProfile(id: string) {
  const profile = await getProfile(id)
  const index = await readIndex()
  const liveConfigPath = resolveLiveConfigPath(index.preferences)
  const validation = await buildValidation(profile.content)
  if (!validation.valid) {
    throw new Error(validation.issues[0]?.message ?? "Profile is invalid")
  }

  const backupPath = await backupLiveConfig(liveConfigPath)
  await writeLiveConfig(profile.content, liveConfigPath)

  index.activeProfileId = id
  index.profiles = index.profiles.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          lastActivatedAt: new Date().toISOString(),
          updatedAt: entry.updatedAt,
        }
      : entry,
  )
  await writeIndex(index)

  return {
    appName: APP_NAME,
    backupCreated: Boolean(backupPath),
    backupPath,
    livePath: liveConfigPath,
  }
}
