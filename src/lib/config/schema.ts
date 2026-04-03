import Ajv from "ajv"
import addFormats from "ajv-formats"

import type { ValidationIssue, ValidationResult } from "@/lib/config/types"

const builtinSchema = {
  type: "object",
  properties: {
    $schema: { type: "string" },
    model: { type: "string" },
    small_model: { type: "string" },
    theme: { type: "string" },
    share: { enum: ["manual", "auto", "disabled"] },
    autoupdate: { anyOf: [{ type: "boolean" }, { const: "notify" }] },
    enabled_providers: { type: "array", items: { type: "string" } },
    disabled_providers: { type: "array", items: { type: "string" } },
    tools: { type: "object" },
    provider: { type: "object" },
    server: { type: "object" },
    tui: { type: "object" },
    agent: { type: "object" },
    command: { type: "object" },
    keybinds: { type: "object" },
    formatter: { type: "object" },
    permission: { type: "object" },
    compaction: { type: "object" },
    watcher: { type: "object" },
    mcp: { type: "object" },
    plugin: { anyOf: [{ type: "array" }, { type: "object" }] },
    instructions: { type: "array", items: { type: "string" } },
    experimental: { type: "object" },
  },
  additionalProperties: true,
} as const

const ajv = new Ajv({ allErrors: true, strict: false })
addFormats(ajv)

const validate = ajv.compile(builtinSchema)

function mapErrors(): ValidationIssue[] {
  return (validate.errors ?? []).map((error) => ({
    path: error.instancePath || "/",
    message: error.message ?? "Invalid value",
  }))
}

export async function validateConfigDocument(value: unknown): Promise<ValidationResult> {
  const valid = validate(value)
  return {
    valid: Boolean(valid),
    issues: valid ? [] : mapErrors(),
  }
}
