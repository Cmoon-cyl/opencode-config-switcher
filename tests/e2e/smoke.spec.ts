import { test, expect } from "@playwright/test"

test("shows the configuration workspace shell", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByText("OpenCode Config Switcher")).toBeVisible()
  await expect(page.getByRole("button", { name: "Apply" })).toBeVisible()
})

test("switches between overview editor and diff tabs", async ({ page, request }) => {
  await request.post("/api/profiles", {
    data: {
      name: "Smoke Profile",
      note: "created during smoke test",
      source: "manual",
      content: '{"share":"manual"}',
    },
  })

  await page.goto("/")

  await expect(page.getByRole("tab", { name: "Editor" })).toBeVisible()
  await page.getByRole("tab", { name: "Editor" }).click()
  await expect(page.getByRole("button", { name: "Format" })).toBeVisible()

  await page.getByRole("tab", { name: "Diff" }).click()
  await expect(page.getByText("Comparing the selected profile with the current live OpenCode config.")).toBeVisible()
})

test("renames a profile from the overview dialog", async ({ page, request }) => {
  await request.post("/api/profiles", {
    data: {
      name: "Rename Profile",
      note: "rename smoke test",
      source: "manual",
      content: '{"share":"manual"}',
    },
  })

  await page.goto("/")
  await page.getByRole("button", { name: "Rename", exact: true }).click()
  await page.getByLabel("Profile name").fill("Renamed In Browser")
  await page.getByRole("button", { name: "Save name" }).click()

  await expect(page.getByText("Renamed In Browser").first()).toBeVisible()
})

test("switches to Chinese and keeps the locale after reload", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("button", { name: "中文" })).toHaveCount(0)
  await page.getByRole("button", { name: "Preferences" }).click()
  await page.getByRole("button", { name: "中文" }).click()

  await expect(page.getByRole("button", { name: "导入" })).toBeVisible()
  await expect(page.getByRole("tab", { name: "编辑器" })).toBeVisible()

  await page.reload()

  await expect(page.getByRole("button", { name: "导入" })).toBeVisible()
  await expect(page.getByRole("tab", { name: "编辑器" })).toBeVisible()
})

test("deletes a profile from the overview danger area", async ({ page, request }) => {
  const profileName = `Delete Profile ${Date.now()}`

  await request.post("/api/profiles", {
    data: {
      name: profileName,
      note: "delete smoke test",
      source: "manual",
      content: '{"share":"manual"}',
    },
  })

  await page.goto("/")
  await page.getByRole("button", { name: "Delete profile", exact: true }).click()
  await page.getByRole("button", { name: "Delete" }).click()

  await expect(page.getByText(profileName)).toHaveCount(0)
})

test("updates live config path from preferences directory mode", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Preferences" }).click()
  await page.getByRole("button", { name: "Directory" }).click()
  await page.getByLabel("Config directory").fill("/tmp/opencode")
  await page.getByRole("button", { name: "Save preferences" }).click()

  await expect(page.getByText("/tmp/opencode/opencode.json")).toBeVisible()
})
