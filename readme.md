# MP3 Metadata Editor

Local-first Bun + React app for fixing MP3 tags in bulk before importing them into Spotify as local files.

## What it does

- drag and drop a batch of `.mp3` files
- prefill each track from whatever ID3 metadata already exists
- set session defaults for `album`, `artist`, `album artist`, `year`, `genre`, and `cover art`
- override any field per track
- export the edited files as a single zip download

v1 is intentionally narrow:

- MP3 only
- no backend
- no database
- no auth
- no direct write-back to the original files

## Stack

- Bun
- Vite
- React + TypeScript
- Tailwind CSS
- `react-dropzone`
- `music-metadata`
- `mp3tag.js`
- `jszip`
- `file-saver`

## Browser support

Primary target:

- desktop Safari on macOS

Also expected to work in:

- Chrome
- Firefox

The export path is zip-download based because it is the safest Safari-compatible option. Safari may open the zip in a new tab instead of saving it immediately; if that happens, save the opened file manually with `Cmd+S`.

## How it works

Each track keeps three layers of state:

- original parsed metadata
- session defaults
- per-track overrides

Effective values are resolved in this order:

`override -> default -> original -> fallback`

Fallbacks:

- `title`: filename without `.mp3`
- text fields: empty string
- numeric fields: empty / unset
- cover art: none

## Development

Install dependencies:

```bash
bun install
```

Run the dev server:

```bash
bun run dev
```

Create a production build:

```bash
bun run build
```

Run tests:

```bash
bun run test:run
```

## Current features

- batch drag/drop intake
- metadata prefill from existing MP3 tags
- batch defaults panel
- expandable per-track editor
- cover art preview and override support
- export validation for numeric tag fields
- zip export with Safari fallback messaging

## Notes

- The app writes standard ID3 fields used by common local players and Spotify local files: title, artist, album, album artist, track number, disc number, year, genre, comment, and cover art.
- The audio stream is preserved; only the tags are rewritten.
- Future enhancements could include saved presets, filename renaming, direct-save support in Chromium, and extra formats such as FLAC or M4A.
