import os from "node:os"
import path from "node:path"

import type { LiveConfigPathPreference } from "@/lib/config/types"

export const APP_NAME = "OpenCode Config Switcher"

function getPathModule(platform: NodeJS.Platform) {
  return platform === "win32" ? path.win32 : path.posix
}

export function getAppDataDir() {
  const fromEnv = process.env.OPENCODE_SWITCHER_APP_DATA_DIR
  if (fromEnv) {
    return fromEnv
  }

  if (process.env.APPDATA) {
    return path.join(process.env.APPDATA, "opencode-config-switcher")
  }

  return path.join(os.homedir(), ".opencode-config-switcher")
}

export function getProfilesDir() {
  return path.join(getAppDataDir(), "profiles")
}

export function getBackupsDir() {
  return path.join(getAppDataDir(), "backups")
}

export function getIndexPath() {
  return path.join(getAppDataDir(), "index.json")
}

export function getDefaultLiveConfigPath(platform = process.platform, homeDirectory = os.homedir()) {
  return getPathModule(platform).join(homeDirectory, ".config", "opencode", "opencode.json")
}

export function buildLiveConfigPath(
  preference: LiveConfigPathPreference,
  platform = process.platform,
  homeDirectory = os.homedir(),
) {
  if (preference.mode === "file" && preference.filePath) {
    return preference.filePath
  }

  if (preference.mode === "directory" && preference.directory) {
    return getPathModule(platform).join(preference.directory, "opencode.json")
  }

  return getDefaultLiveConfigPath(platform, homeDirectory)
}

export function getLiveConfigPath() {
  const fromEnv = process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
  if (fromEnv) {
    return fromEnv
  }

  return buildLiveConfigPath({ mode: "default" })
}
