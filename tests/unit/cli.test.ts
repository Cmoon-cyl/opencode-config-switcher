import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"

import { runCli } from "@/cli/commands"
import { createProfile } from "@/lib/config/service"

describe("ocs cli", () => {
  const fixtureRoot = path.join(os.tmpdir(), `ocs-cli-tests-${Date.now()}`)
  const appDataDir = path.join(fixtureRoot, "data")
  const liveConfigPath = path.join(fixtureRoot, "current", "opencode.json")
  const importFilePath = path.join(fixtureRoot, "imports", "work.json")

  beforeEach(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
    await fs.mkdir(path.dirname(liveConfigPath), { recursive: true })
    await fs.mkdir(path.dirname(importFilePath), { recursive: true })
    await fs.writeFile(liveConfigPath, '{"share":"manual"}')
    await fs.writeFile(importFilePath, '{"share":"auto"}')
    process.env.OPENCODE_SWITCHER_APP_DATA_DIR = appDataDir
    process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH = liveConfigPath
  })

  afterAll(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
  })

  it("falls back to the platform default live path when no env override is set", async () => {
    delete process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
    delete process.env.OPENCODE_SWITCHER_APP_DATA_DIR

    const result = await runCli(["path"], {
      env: {
        platform: "win32",
        homeDirectory: "C:\\Users\\cmoon",
      },
    })

    expect(result.output).toContain("C:\\Users\\cmoon\\.config\\opencode\\opencode.json")
  })

  it("switches live config path to default mode", async () => {
    delete process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
    const result = await runCli(["path", "--default"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("Live config path set to")
  })

  it("switches live config path to directory mode", async () => {
    delete process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
    const result = await runCli(["path", "--dir", "/tmp/opencode"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("opencode.json")
  })

  it("switches live config path to file mode", async () => {
    delete process.env.OPENCODE_SWITCHER_LIVE_CONFIG_PATH
    const result = await runCli(["path", "--file", "/tmp/custom-opencode.json"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("/tmp/custom-opencode.json")
  })

  it("adds a profile from an explicit file path", async () => {
    const result = await runCli(["add", importFilePath, "Work"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("Added profile")
  })

  it("adds a profile from the current live config", async () => {
    const result = await runCli(["add", "--cur", "Current"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("Current")
  })

  it("lists saved profiles", async () => {
    await createProfile({
      name: "Work",
      note: "work profile",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const result = await runCli(["list"])
    expect(result.output).toContain("Profiles")
    expect(result.output).toContain("Work")
  })

  it("switches to a profile by name", async () => {
    await createProfile({
      name: "Work",
      note: "work profile",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const result = await runCli(["switch", "Work"])
    expect(result.exitCode).toBe(0)
    expect(result.output).toContain("Switched to")
  })

  it("shows path command usage when called without flags", async () => {
    const result = await runCli(["path"])
    expect(result.output).toContain("ocs path --show")
  })

  it("prints the current live config path with --show", async () => {
    const result = await runCli(["path", "--show"])
    expect(result.output).toContain(liveConfigPath)
  })

  it("requires y/n confirmation before remove and shows file path", async () => {
    await createProfile({
      name: "Work",
      note: "work profile",
      content: '{"share":"manual"}',
      source: "manual",
    })

    const result = await runCli(["remove", "Work"], { stdin: "n\n" })
    expect(result.output).toContain("Continue? [y/N]")
    expect(result.output).toContain("File:")
    expect(result.exitCode).toBe(0)
  })

  it("fails on ambiguous profile names", async () => {
    await createProfile({
      name: "Duplicate",
      note: "first",
      content: '{"share":"manual"}',
      source: "manual",
    })
    await createProfile({
      name: "Duplicate",
      note: "second",
      content: '{"share":"auto"}',
      source: "manual",
    })

    const result = await runCli(["switch", "Duplicate"])
    expect(result.exitCode).toBe(1)
    expect(result.output).toContain("Multiple profiles match")
  })

  it("starts the web app workflow", async () => {
    const result = await runCli(["web"], {
      deps: {
        launchWebApp: async () => "http://127.0.0.1:3010",
      },
    })
    expect(result.output).toContain("Opening web UI")
  })

  it("shows help for each subcommand", async () => {
    const result = await runCli(["remove", "--help"])
    expect(result.output).toContain("ocs remove <name-or-id>")
    expect(result.output).toContain("Continue? [y/N]")
  })

  it("shows path command help", async () => {
    const result = await runCli(["path", "--help"])
    expect(result.output).toContain("ocs path --default")
    expect(result.output).toContain("ocs path --dir <directory>")
    expect(result.output).toContain("ocs path --file <file>")
  })

  it("exposes ocs as the package bin", async () => {
    const manifest = JSON.parse(await fs.readFile(path.join(process.cwd(), "package.json"), "utf8"))
    expect(manifest.bin?.ocs).toBeDefined()
  })
})
