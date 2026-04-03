import { runCli } from "@/cli/commands"
import { launchWebApp } from "@/cli/web"

async function main() {
  const result = await runCli(process.argv.slice(2), {
    deps: {
      launchWebApp,
    },
    stdin: undefined,
  })

  if (result.output) {
    process.stdout.write(`${result.output}\n`)
  }

  process.exitCode = result.exitCode
}

void main()
