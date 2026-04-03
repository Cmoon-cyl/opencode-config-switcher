import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { AppShell } from "@/components/app-shell"
import type { AppState } from "@/lib/config/types"

const state: AppState = {
  profiles: [
    {
      id: "profile-1",
      name: "Work",
      note: "Main work profile",
      fileName: "profile-1.jsonc",
      source: "manual",
      createdAt: "2026-04-03T00:00:00.000Z",
      updatedAt: "2026-04-03T00:00:00.000Z",
      lastActivatedAt: null,
      content: '{"share":"manual"}',
      topLevelKeys: ["share"],
      validation: {
        valid: true,
        issues: [],
      },
    },
  ],
  activeProfileId: "profile-1",
  preferences: {
    liveConfig: { mode: "default" },
  },
  live: {
    status: "missing",
    path: "C:/Users/Administrator/.config/opencode/opencode.json",
    matchedProfileId: null,
    message: "No live config found yet.",
  },
}

describe("AppShell", () => {
  beforeEach(() => {
    global.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      const jsonResponse = (payload: unknown) =>
        Promise.resolve({
          ok: true,
          json: async () => payload,
          text: async () => JSON.stringify(payload),
        })

      if (url.includes("/api/profiles/profile-1") && init?.method === "DELETE") {
        return jsonResponse({ ok: true })
      }

      if (url.includes("/api/profiles/profile-1") && !url.includes("/apply")) {
        return jsonResponse({
          ...state.profiles[0],
          name: "Renamed Work",
        })
      }

      if (url.includes("/api/preferences")) {
        return jsonResponse({
          ...state,
          preferences: {
            liveConfig: {
              mode: "directory",
              directory: "/tmp/opencode",
            },
          },
          live: {
            ...state.live,
            path: "/tmp/opencode/opencode.json",
          },
        })
      }

      if (url.includes("/api/state")) {
        return jsonResponse(state)
      }

      return jsonResponse({ ok: true })
    }) as jest.Mock
  })

  afterEach(() => {
    jest.restoreAllMocks()
    window.localStorage.clear()
  })

  it("renders the profile rail, status strip, and editor tabs", () => {
    render(<AppShell initialState={state} />)

    expect(screen.getByText("Profiles")).toBeInTheDocument()
    expect(screen.getByText("Live Config")).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Editor" })).toBeInTheDocument()
  })

  it("switches from overview to editor and diff tabs", async () => {
    const user = userEvent.setup()

    render(<AppShell initialState={state} />)

    expect(screen.getByRole("tab", { name: "Overview" })).toBeInTheDocument()

    await user.click(screen.getByRole("tab", { name: "Editor" }))
    expect(screen.getByRole("button", { name: "Format" })).toBeInTheDocument()

    await user.click(screen.getByRole("tab", { name: "Diff" }))
    expect(
      screen.getByText("Comparing the selected profile with the current live OpenCode config."),
    ).toBeInTheDocument()
  })

  it("renames the selected profile from the overview area", async () => {
    const user = userEvent.setup()

    render(<AppShell initialState={state} />)

    await user.click(screen.getByRole("button", { name: "Rename" }))
    await user.clear(screen.getByLabelText("Profile name"))
    await user.type(screen.getByLabelText("Profile name"), "Renamed Work")
    await user.click(screen.getByRole("button", { name: "Save name" }))

    await waitFor(() => {
      expect(screen.getAllByText("Renamed Work").length).toBeGreaterThan(0)
    })
  })

  it("switches visible UI text to Chinese without changing profile data", async () => {
    const user = userEvent.setup()

    render(<AppShell initialState={state} />)

    expect(screen.queryByRole("button", { name: "中文" })).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Preferences" }))
    await user.click(screen.getByRole("button", { name: "中文" }))

    expect(screen.getByRole("button", { name: "导入" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "编辑器" })).toBeInTheDocument()
    expect(screen.getAllByText("Work").length).toBeGreaterThan(0)
  })

  it("deletes the selected profile after confirmation", async () => {
    const user = userEvent.setup()

    render(<AppShell initialState={state} />)

    await user.click(screen.getByRole("button", { name: "Delete profile" }))
    await user.click(screen.getByRole("button", { name: "Delete" }))

    await waitFor(() => {
      expect(screen.queryAllByText("Work")).toHaveLength(0)
    })
  })

  it("updates the live config path from preferences directory mode", async () => {
    const user = userEvent.setup()

    render(<AppShell initialState={state} />)

    await user.click(screen.getByRole("button", { name: "Preferences" }))
    await user.click(screen.getByRole("button", { name: "Directory" }))
    await user.clear(screen.getByLabelText("Config directory"))
    await user.type(screen.getByLabelText("Config directory"), "/tmp/opencode")
    await user.click(screen.getByRole("button", { name: "Save preferences" }))

    await waitFor(() => {
      expect(screen.getByText("/tmp/opencode/opencode.json")).toBeInTheDocument()
    })
  })
})
