import path from "node:path"
import { spawn } from "node:child_process"

function openBrowser(url: string) {
  const platform = process.platform

  if (platform === "win32") {
    spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" })
    return
  }

  if (platform === "darwin") {
    spawn("open", [url], { detached: true, stdio: "ignore" })
    return
  }

  spawn("xdg-open", [url], { detached: true, stdio: "ignore" })
}

export async function launchWebApp() {
  const cliRoot = path.resolve(__dirname, "..")
  const url = "http://127.0.0.1:3000"
  const nextBin = require.resolve("next/dist/bin/next")

  const child = spawn(process.execPath, [nextBin, "dev", "--hostname", "127.0.0.1", "--port", "3000"], {
    cwd: cliRoot,
    detached: true,
    stdio: "ignore",
    env: process.env,
  })

  child.unref()
  openBrowser(url)
  return url
}
