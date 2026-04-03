import fs from "node:fs/promises"
import path from "node:path"

import {
  getBackupsDir,
  getIndexPath,
  getLiveConfigPath,
  getProfilesDir,
} from "@/lib/config/constants"
import type { ProfileMetadata, StoredIndex } from "@/lib/config/types"

const emptyIndex: StoredIndex = {
  activeProfileId: null,
  profiles: [],
  preferences: {
    liveConfig: { mode: "default" },
  },
}

function createEmptyIndex(): StoredIndex {
  return {
    activeProfileId: emptyIndex.activeProfileId,
    profiles: [],
    preferences: {
      liveConfig: { mode: "default" },
    },
  }
}

export async function ensureStorage() {
  await fs.mkdir(getProfilesDir(), { recursive: true })
  await fs.mkdir(getBackupsDir(), { recursive: true })
}

export async function readIndex(): Promise<StoredIndex> {
  await ensureStorage()

  try {
    const content = await fs.readFile(getIndexPath(), "utf8")
    const parsed = JSON.parse(content) as StoredIndex
    return {
      activeProfileId: parsed.activeProfileId ?? null,
      profiles: parsed.profiles ?? [],
      preferences: parsed.preferences ?? createEmptyIndex().preferences,
    }
  } catch {
    return createEmptyIndex()
  }
}

export async function writeIndex(index: StoredIndex) {
  await ensureStorage()
  await fs.writeFile(getIndexPath(), JSON.stringify(index, null, 2), "utf8")
}

export async function writeProfileContent(fileName: string, content: string) {
  await ensureStorage()
  await fs.writeFile(path.join(getProfilesDir(), fileName), content, "utf8")
}

export async function readProfileContent(fileName: string) {
  return fs.readFile(path.join(getProfilesDir(), fileName), "utf8")
}

export async function deleteProfileContent(fileName: string) {
  await fs.rm(path.join(getProfilesDir(), fileName), { force: true })
}

export function getProfileFilePath(fileName: string) {
  return path.join(getProfilesDir(), fileName)
}

export async function readLiveConfig(liveConfigPath = getLiveConfigPath()) {
  return fs.readFile(liveConfigPath, "utf8")
}

export async function writeLiveConfig(content: string, liveConfigPath = getLiveConfigPath()) {
  await fs.mkdir(path.dirname(liveConfigPath), { recursive: true })
  await fs.writeFile(liveConfigPath, content, "utf8")
}

export async function backupLiveConfig(liveConfigPath = getLiveConfigPath()) {
  try {
    const current = await readLiveConfig(liveConfigPath)
    await ensureStorage()
    const backupName = `${new Date().toISOString().replace(/[:.]/g, "-")}-opencode.jsonc`
    const backupPath = path.join(getBackupsDir(), backupName)
    await fs.writeFile(backupPath, current, "utf8")
    return backupPath
  } catch {
    return null
  }
}

export function sortProfiles(profiles: ProfileMetadata[]) {
  return [...profiles].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
}
