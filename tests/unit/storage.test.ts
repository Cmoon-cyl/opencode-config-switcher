import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"

import {
  applyProfile,
  createProfile,
  deleteProfile,
  getAppState,
  updateProfile,
} from "@/lib/config/service"

describe("config service", () => {
  const fixtureRoot = path.join(os.tmpdir(), `opencode-config-switcher-tests-${Date.now()}`)
  const liveConfigPath = path.join(fixtureRoot, "opencode.jsonc")
  const appDataDir = path.join(fixtureRoot, "data")

  beforeEach(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
    process.env.OPENCODE_SWITCHER_APP_DATA_DIR = appDataDir
    process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH = liveConfigPath
  })

  afterAll(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
  })

  it("creates a profile and stores metadata separately", async () => {
    const profile = await createProfile({
      name: "Work",
      note: "work profile",
      content: '{"share":"manual"}',
      source: "manual",
    })

    expect(profile.name).toBe("Work")
    expect(profile.fileName.endsWith(".jsonc")).toBe(true)

    const state = await getAppState()
    expect(state.profiles).toHaveLength(1)
    expect(state.profiles[0]?.content).toBe('{"share":"manual"}')
  })

  it("detects a live config match using normalized content", async () => {
    const profile = await createProfile({
      name: "Live Match",
      note: "same as live",
      content: '{"share":"manual"}',
      source: "manual",
    })

    await fs.mkdir(path.dirname(liveConfigPath), { recursive: true })
    await fs.writeFile(liveConfigPath, '{\n  "share": "manual",\n}')

    const state = await getAppState()
    expect(state.live.status).toBe("matching")
    expect(state.live.matchedProfileId).toBe(profile.id)
  })

  it("creates a backup before applying a profile", async () => {
    await fs.mkdir(path.dirname(liveConfigPath), { recursive: true })
    await fs.writeFile(liveConfigPath, '{"share":"auto"}')

    const profile = await createProfile({
      name: "Apply",
      note: "apply profile",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const result = await applyProfile(profile.id)
    expect(result.backupCreated).toBe(true)

    const state = await getAppState()
    expect(state.live.status).toBe("matching")
    expect(state.live.matchedProfileId).toBe(profile.id)
  })

  it("updates and deletes profiles", async () => {
    const profile = await createProfile({
      name: "Draft",
      note: "first",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const updated = await updateProfile(profile.id, {
      name: "Draft Updated",
      note: "second",
      content: '{"share":"auto"}',
    })

    expect(updated.name).toBe("Draft Updated")

    await deleteProfile(profile.id)
    const state = await getAppState()
    expect(state.profiles).toHaveLength(0)
  })

  it("renames a profile without changing note or content", async () => {
    const profile = await createProfile({
      name: "Draft",
      note: "keep this note",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const renamed = await updateProfile(profile.id, {
      name: "Renamed Draft",
      note: profile.note,
      content: profile.content,
    })

    expect(renamed.name).toBe("Renamed Draft")
    expect(renamed.note).toBe("keep this note")
    expect(renamed.content).toBe('{"share":"manual"}')
  })
})
