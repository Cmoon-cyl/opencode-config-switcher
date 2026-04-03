import { AppShell } from "@/components/app-shell"
import { getAppState } from "@/lib/config/service"

export default async function HomePage() {
  const initialState = await getAppState()
  return <AppShell initialState={initialState} />
}
