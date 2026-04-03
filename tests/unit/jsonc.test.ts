import { normalizeConfigText, parseConfigText, summarizeTopLevelKeys } from "@/lib/config/jsonc"

describe("jsonc helpers", () => {
  it("parses comments and trailing commas", () => {
    const result = parseConfigText('{\n  // comment\n  "share": "manual",\n}')
    expect(result.ok).toBe(true)
    expect(result.data).toEqual({ share: "manual" })
  })

  it("normalizes equivalent documents identically", () => {
    const first = normalizeConfigText('{"share":"manual"}')
    const second = normalizeConfigText('{\n  "share": "manual",\n}')
    expect(first).toBe(second)
  })

  it("summarizes top-level keys", () => {
    expect(summarizeTopLevelKeys({ share: "manual", mcp: {}, plugin: [] })).toEqual([
      "mcp",
      "plugin",
      "share",
    ])
  })
})
