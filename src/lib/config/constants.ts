import os from "node:os"
import path from "node:path"

export const APP_NAME = "OpenCode Config Switcher"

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

export function getLiveConfigPath() {
  return (
    process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH ??
    "C:\\Users\\Administrator\\.config\\opencode\\opencode.json"
  )
}
