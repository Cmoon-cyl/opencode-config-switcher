import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { PreferencesPanel } from "@/components/preferences-panel"
import { UiLanguageProvider } from "@/components/providers/ui-language-provider"
import type { AppPreferences } from "@/lib/config/types"

const preferences: AppPreferences = {
  liveConfig: { mode: "default" },
}

describe("PreferencesPanel", () => {
  it("uses a wider dialog and allows long path preview wrapping", async () => {
    const user = userEvent.setup()

    render(
      <UiLanguageProvider>
        <PreferencesPanel
          preferences={preferences}
          currentPath="C:/Users/Administrator/.config/opencode/opencode.json"
          onSave={async () => {}}
        />
      </UiLanguageProvider>,
    )

    await user.click(screen.getByRole("button", { name: "Preferences" }))

    const dialog = screen.getByRole("dialog")
    expect(dialog.className).toContain("sm:max-w-lg")

    const pathPreview = screen.getByText("C:/Users/Administrator/.config/opencode/opencode.json")
    expect(pathPreview.className).toContain("break-all")
  })
})
