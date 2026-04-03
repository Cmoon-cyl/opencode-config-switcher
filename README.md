# OpenCode Config Switcher

A local web application for managing multiple full `opencode.json` profiles, editing them as JSONC, comparing them against the live config, and applying one selected profile back to the real OpenCode config path with automatic backup creation.

## What It Does

- stores multiple complete OpenCode config profiles
- imports from the current live config or uploaded JSON/JSONC files
- edits profiles in a Monaco-based JSONC editor
- compares a saved profile against the current live config
- applies one selected profile to `C:\Users\Administrator\.config\opencode\opencode.json`
- keeps automatic backups before overwrite
- detects drift between the saved library and the live config
- supports profile rename and delete flows
- supports UI language switching between English and Chinese

## Stack

- Next.js 16
- React 19
- TypeScript
- shadcn/ui
- Tailwind CSS
- Monaco Editor
- `jsonc-parser`
- AJV
- Jest + Testing Library
- Playwright

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm test
npm run test:e2e
```

## Default Data Paths

Live config target:

```text
C:\Users\Administrator\.config\opencode\opencode.json
```

App data directory:

```text
%APPDATA%\opencode-config-switcher
```

Inside the app data directory the project keeps:

- `index.json`
- `profiles/`
- `backups/`

## Testing

Run the full verification suite:

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

## Current UI Workflow

- top bar for import, save, and apply
- live config status strip
- left rail for saved profiles
- right work area with `Overview`, `Editor`, and `Diff`
- app-owned bottom-left `Preferences` panel for UI language switching
- rename and delete controls in the profile overview area

## Notes

- profile switching uses whole-file snapshots, not field-level merges
- UI language switching only affects the application interface, not profile content
- secrets are currently stored locally in plain text inside saved profile files
