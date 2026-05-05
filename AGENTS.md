# AGENTS.md

## Cursor Cloud specific instructions

### Overview

MP3 Metadata Editor is a pure-frontend React 19 + TypeScript + Vite SPA with no backend, no database, and no auth. The only service to run is the Vite dev server.

### Running the app

- `bun dev` starts the Vite dev server on `http://localhost:5173`.
- Add `--host 0.0.0.0` if you need network access from outside the container.
- The Vite config proxies `/api/mb` to the MusicBrainz public API (no key required; needs internet).

### Standard commands (see `package.json` scripts)

| Task | Command |
|------|---------|
| Dev server | `bun dev` |
| Type check | `npx tsc -b` |
| Tests | `bun test:run` (or `npx vitest run`) |
| Build | `bun run build` |

### Non-obvious notes

- The project has `packageManager: pnpm@10.24.0` in `package.json` but ships a `bun.lock` lockfile and the README recommends `bun install`. Use **Bun** for installs and running scripts to match the lockfile.
- Tests use `jsdom` environment with a setup file at `src/test/setup.ts`.
- There is no dedicated lint command (no ESLint config). Type-checking via `tsc -b` is the primary static analysis.
- Creating test MP3 files: `ffmpeg` is available in the VM. Generate a quick test file with `ffmpeg -y -f lavfi -i "sine=frequency=440:duration=3" -codec:a libmp3lame -b:a 128k /tmp/test_track.mp3`.
