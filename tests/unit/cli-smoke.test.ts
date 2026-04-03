import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"

describe("bundled cli", () => {
  const fixtureRoot = path.join(os.tmpdir(), `ocs-cli-smoke-${Date.now()}`)
  const appDataDir = path.join(fixtureRoot, "data")
  const liveConfigPath = path.join(fixtureRoot, "current", "opencode.json")
  const env = {
    ...process.env,
    OPENCODE_SWITCHER_APP_DATA_DIR: appDataDir,
    OPENCODE_SWITCHER_LIVE_CONFIG_PATH: liveConfigPath,
  }

  beforeAll(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
    await fs.mkdir(path.dirname(liveConfigPath), { recursive: true })
    await fs.writeFile(liveConfigPath, '{"share":"manual"}')
  })

  afterAll(async () => {
    await fs.rm(fixtureRoot, { recursive: true, force: true })
  })

  it("prints the live config path from the built cli", () => {
    const output = execFileSync("node", ["dist/index.js", "path", "--show"], {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
    })

    expect(output).toContain("opencode.json")
  })

  it("lists profiles after add --cur from the built cli", () => {
    execFileSync("node", ["dist/index.js", "add", "--cur", "Smoke"], {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
    })

    const output = execFileSync("node", ["dist/index.js", "list"], {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
    })

    expect(output).toContain("Smoke")
  })
})
