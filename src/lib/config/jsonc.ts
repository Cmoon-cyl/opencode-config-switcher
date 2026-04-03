import { format, parse, printParseErrorCode } from "jsonc-parser"

import type { ValidationIssue } from "@/lib/config/types"

export function parseConfigText(input: string) {
  const errors: { error: number; offset: number; length: number }[] = []
  const data = parse(input, errors, {
    allowTrailingComma: true,
    disallowComments: false,
  })

  return {
    ok: errors.length === 0,
    data,
    errors: errors.map((error) => ({
      path: `offset:${error.offset}`,
      message: printParseErrorCode(error.error),
    })) satisfies ValidationIssue[],
  }
}

export function normalizeConfigText(input: string) {
  const result = parseConfigText(input)
  if (!result.ok) {
    throw new Error(result.errors[0]?.message ?? "Invalid JSONC")
  }

  return JSON.stringify(result.data, null, 2)
}

export function summarizeTopLevelKeys(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return []
  }

  return Object.keys(value).sort((left, right) => left.localeCompare(right))
}

export function formatConfigText(input: string) {
  const edits = format(input, undefined, {
    insertSpaces: true,
    tabSize: 2,
  })

  if (!edits.length) {
    return input
  }

  let output = input
  for (const edit of edits.reverse()) {
    output = output.slice(0, edit.offset) + edit.content + output.slice(edit.offset + edit.length)
  }
  return output
}
