# MP3 Metadata Editor

Local-first web app for batch editing MP3 metadata before importing tracks into Spotify as local files.

## Features

- Drag and drop a batch of `.mp3` files
- Prefill fields from the metadata already embedded in each file
- Apply session defaults for album, artist, album artist, year, genre, and cover art
- Override any field per track
- Export the edited files as a single zip download
- Rename exported files to the effective song title

## Tech Stack

- Bun
- Vite
- React
- TypeScript
- Tailwind CSS
- `react-dropzone`
- `music-metadata`
- `mp3tag.js`
- `jszip`
- `file-saver`

## Browser Support

Primary target:

- Safari on macOS

Also expected to work in:

- Chrome
- Firefox

The app exports a zip instead of writing directly back to disk because that is the most reliable cross-browser flow, especially on Safari. If Safari opens the zip in a new tab instead of downloading it immediately, save it manually with `Cmd+S`.

## How It Works

Each track is resolved from four layers:

`override -> default -> original metadata -> fallback`

Fallback behavior:

- `title`: filename without `.mp3`
- text fields: empty string
- numeric fields: empty / unset
- cover art: none

The app rewrites standard ID3 fields used by common local players and Spotify local files, including title, artist, album, album artist, track number, disc number, year, genre, comment, and cover art. The audio stream itself is left untouched.

## Development

Install dependencies:

```bash
bun install
```

Start the dev server:

```bash
bun run dev
```

Build for production:

```bash
bun run build
```

Run tests:

```bash
bun run test:run
```

## Scope

This project is intentionally narrow:

- MP3 only
- no backend
- no database
- no auth
- no direct write-back to original files
