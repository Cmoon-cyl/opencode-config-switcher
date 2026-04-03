import { validateConfigDocument } from "@/lib/config/schema"

describe("schema validation", () => {
  it("accepts a known valid config", async () => {
    const result = await validateConfigDocument({ share: "manual", enabled_providers: ["openai"] })
    expect(result.valid).toBe(true)
  })

  it("returns validation issues for invalid data", async () => {
    const result = await validateConfigDocument({ share: 1 })
    expect(result.valid).toBe(false)
    expect(result.issues.length).toBeGreaterThan(0)
  })
})
