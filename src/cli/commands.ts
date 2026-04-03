import fs from "node:fs/promises"
import readline from "node:readline/promises"

import {
  applyProfile,
  createProfile,
  deleteProfile,
  findProfilesByNameOrId,
  getAppState,
  importLiveProfile,
  updateAppPreferences,
} from "@/lib/config/service"
import { buildLiveConfigPath } from "@/lib/config/constants"
import { getProfileFilePath } from "@/lib/config/storage"

type CliResult = { exitCode: number; output: string }

type CliDeps = {
  launchWebApp: () => Promise<string>
}

type ProfileResolution = { error: string } | { profile: Awaited<ReturnType<typeof getAppState>>["profiles"][number] }

const defaultDeps: CliDeps = {
  launchWebApp: async () => "http://127.0.0.1:3000",
}

function ok(output: string): CliResult {
  return { exitCode: 0, output }
}

function fail(output: string): CliResult {
  return { exitCode: 1, output }
}

async function resolveSingleProfile(nameOrId: string): Promise<ProfileResolution> {
  const matches = await findProfilesByNameOrId(nameOrId)
  if (!matches.length) {
    return { error: `No profile matches '${nameOrId}'.` }
  }
  if (matches.length > 1) {
    return {
      error: `Multiple profiles match '${nameOrId}':\n${matches.map((profile) => `- ${profile.id} ${profile.name}`).join("\n")}`,
    }
  }
  return { profile: matches[0] }
}

export async function runCli(
  argv: string[] = [],
  options: {
    stdin?: string
    deps?: Partial<CliDeps>
    env?: {
      platform?: NodeJS.Platform
      homeDirectory?: string
    }
  } = {},
): Promise<CliResult> {
  const [command, ...rest] = argv
  const deps = { ...defaultDeps, ...options.deps }
  const subcommandHelp = {
    web: "ocs web\nOpen the web UI in your browser.",
    list: "ocs list\nList saved profiles.",
    add: "ocs add <path> [name]\nocs add --cur [name]\nAdd a profile from a file or the current live config.",
    switch: "ocs switch <name-or-id>\nSwitch to a saved profile.",
    remove: "ocs remove <name-or-id>\nShow profile name, id, and file path, then ask: Continue? [y/N]",
    path: "ocs path --show\nocs path --default\nocs path --dir <directory>\nocs path --file <file>\nShow or change the live config path.",
  } as const

  if (!command || command === "help" || command === "--help") {
    return ok("ocs web\nocs list\nocs add <path> [name]\nocs add --cur [name]\nocs switch <name-or-id>\nocs remove <name-or-id>\nocs path")
  }

  if (rest.includes("--help")) {
    const help = subcommandHelp[command as keyof typeof subcommandHelp]
    return help ? ok(help) : fail(`Unknown command: ${command}`)
  }

  if (command === "web") {
    const url = await deps.launchWebApp()
    return ok(`Opening web UI: ${url}`)
  }

  if (command === "list") {
    const state = await getAppState()
    const lines = state.profiles.map((profile) => `- ${profile.id} ${profile.name}`)
    return ok(["Profiles", ...lines].join("\n"))
  }

  if (command === "path") {
    const [first, second] = rest

    if (first === "--default") {
      const state = await updateAppPreferences({
        liveConfig: { mode: "default" },
      })
      return ok(`Live config path set to ${state.live.path}`)
    }

    if (first === "--dir") {
      if (!second) {
        return fail("Missing directory path")
      }

      const state = await updateAppPreferences({
        liveConfig: { mode: "directory", directory: second },
      })
      return ok(`Live config path set to ${state.live.path}`)
    }

    if (first === "--file") {
      if (!second) {
        return fail("Missing file path")
      }

      const state = await updateAppPreferences({
        liveConfig: { mode: "file", filePath: second },
      })
      return ok(`Live config path set to ${state.live.path}`)
    }

    if (first === "--show") {
      const state = await getAppState()
      return ok(state.live.path)
    }

    if (options.env?.platform || options.env?.homeDirectory) {
      return ok(
        buildLiveConfigPath(
          { mode: "default" },
          options.env?.platform,
          options.env?.homeDirectory,
        ),
      )
    }

    return ok(subcommandHelp.path)
  }

  if (command === "add") {
    const [source, maybeName] = rest
    if (!source) {
      return fail("Missing source path or --cur")
    }

    if (source === "--cur" || source === "cur") {
      const profile = await importLiveProfile(
        maybeName ?? `Imported ${new Date().toISOString()}`,
        "Imported from current live config",
      )
      return ok(`Added profile ${profile.name}`)
    }

    const content = await fs.readFile(source, "utf8")
    const profile = await createProfile({
      name: maybeName ?? source.split(/[\\/]/).pop()?.replace(/\.(jsonc?|txt)$/i, "") ?? "Imported profile",
      note: `Imported from ${source}`,
      content,
      source: "file-upload",
    })
    return ok(`Added profile ${profile.name}`)
  }

  if (command === "switch") {
    const [nameOrId] = rest
    if (!nameOrId) {
      return fail("Missing profile name or id")
    }

    const resolved = await resolveSingleProfile(nameOrId)
    if ("error" in resolved) {
      return fail(resolved.error)
    }

    await applyProfile(resolved.profile.id)
    return ok(`Switched to ${resolved.profile.name}`)
  }

  if (command === "remove") {
    const [nameOrId] = rest
    if (!nameOrId) {
      return fail("Missing profile name or id")
    }

    const resolved = await resolveSingleProfile(nameOrId)
    if ("error" in resolved) {
      return fail(resolved.error)
    }

    const profile = resolved.profile
    const filePath = getProfileFilePath(profile.fileName)
    const prompt = `Delete this profile?\n\nName: ${profile.name}\nID: ${profile.id}\nFile: ${filePath}\n\nContinue? [y/N]`

    let answer = (options.stdin ?? "").trim().toLowerCase()
    if (options.stdin === undefined) {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      })
      answer = (await rl.question(`${prompt} `)).trim().toLowerCase()
      await rl.close()
    }

    if (answer !== "y" && answer !== "yes") {
      return ok(`${prompt}\nCancelled.`)
    }

    await deleteProfile(profile.id)
    return ok(`${prompt}\nDeleted ${profile.name}`)
  }

  return fail(`Unknown command: ${command}`)
}
