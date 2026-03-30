# MP3 Metadata Editor

A local-first web app for batch editing MP3 metadata, designed for people who need their local files properly tagged before importing into Spotify or any other player

## Why This Exists

I built this because I needed it. I love collecting music, and I couldn't find a tool that let me batch-edit metadata the way I wanted. The existing solutions were either too slow, too Inefficient, or just didn't feel right

This is a personal project. I'm not planning to deploy it yet, if you want to use it, you'll need to clone it and run it locally. It's super simple: no backend, no database, no auth, no tracking

## The Design

Fallout terminal meets 80s MPC. Brushed metal, amber LEDs, chunky rubber pads, and a CRT-style LCD. The UI references the Akai MPC60, the sampler that defined the sound of late-80s hip-hop, but rendered through the lens of retrofuturist computing. Everything is dark, tactile, and slightly weathered.

![UI Screenshot - Empty State](./docs/README/Screenshot-1.png)

![UI Screenshot - Editing Tracks](./docs/README/Screenshot-2.png)

![UI Screenshot - Editing With Defaults](./docs/README/Screenshot-3.png)

The MPC60, released in 1988, was the first non-linear drum machine with 16-bit sampling. Its 4×4 grid became the standard for drum machines and samplers that followed.

[![Akai MPC60](./docs/README/Akai_MPC60.jpg)](https://en.wikipedia.org/wiki/Akai_MPC)

*Click the image to read more about the Akai MPC on Wikipedia*

## Features

- **4×4 Pad Grid** - Drop MP3s onto the pads, tap to edit
- **Batch Defaults** - Set album, artist, album artist, year, genre, and cover art once, apply to all tracks
- **Live Waveforms** - Visualize each track with waveforms decoded via the Web Audio API
- **Export to ZIP** - Clean download with files renamed to their effective titles
- **Sound Effects** - Interactive knobs, buttons, and fader with audio feedback

## Tech Stack

- **Bun** - Fast JavaScript runtime and package manager
- **Vite** - Next-generation frontend tooling
- **React 19** - UI library
- **TypeScript** - Type safety throughout
- **Tailwind CSS 4** - Utility-first styling
- **Vitest** - Testing framework

### External Libraries

- [`music-metadata`](https://github.com/Borewit/music-metadata) (^11.10.1) - Parse MP3 metadata
- [`mp3tag.js`](https://github.com/patheard/mp3tag.js) (^3.16.0) - Write ID3 tags
- [`jszip`](https://github.com/Stuk/jszip) (^3.10.1) - Create ZIP archives
- [`file-saver`](https://github.com/eligrey/FileSaver.js) (^2.0.5) - Trigger downloads
- [`react-dropzone`](https://github.com/react-dropzone/react-dropzone) (^14.3.8) - Drag and drop handling

## Getting Started

This app runs entirely in your browser. No data leaves your machine.

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/mp3-metadata-editor.git
cd mp3-metadata-editor

# Install dependencies
bun install

# Start the development server
bun dev
```

Then open your browser to the URL shown (usually `http://localhost:5173`).

## How It Works

Each track's final metadata is resolved from three layers, in order of priority:

```
override → default → original metadata on the MP3
```

The app rewrites standard ID3 fields: title, artist, album, album artist, track number, disc number, year, genre, comment, and cover art. The audio stream itself is left untouched.

## Development

```bash
# Run tests
bun test:run

# Build for production
bun run build

# Preview production build
bun run preview
```

## Author

**YM**

Forks, samples and remixes are welcome :)

## License

[MIT](LICENSE). Use it for anything, including commercial projects. Fork it, change it, redistribute it—just keep the copyright and permission notice attached to copies (that’s what keeps MIT both permissive and attributable).
