# MPC Chassis Redesign — Design Spec

**Date:** 2026-03-30
**Status:** Approved

---

## Overview

Redesign the app's layout to look and feel like an Akai MPC 60 hardware unit. The current vertical-stack layout is replaced with a fixed four-quadrant chassis grid that fills the viewport. All existing functionality is preserved; only the layout and visual presentation change.

---

## Layout — Four-Quadrant Chassis

The entire app lives inside a single `.mpc-chassis` container styled to evoke the MPC 60 body: dark brushed-metal background, rounded corners, corner screw decorations, subtle bevel.

```
┌─────────────────────┬─────────────────────┐
│  TOP-LEFT           │  TOP-RIGHT          │
│  Brand + Controls   │  LCD Track Display  │
├─────────────────────┼─────────────────────┤
│  BOTTOM-LEFT        │  BOTTOM-RIGHT       │
│  4×4 Pad Grid       │  Editor Panel       │
└─────────────────────┴─────────────────────┘
```

Grid: `grid-template-columns: 1fr 1fr`, top row `auto`, bottom row `1fr`. The chassis has a fixed max-width (~1100px) and fills vertical space.

---

## Quadrant Breakdown

### Top-Left — Brand & Controls (`ExportToolbar` replacement)

- Decorative knob SVG (top-left, references MPC 60's physical data wheel)
- `"Yara's"` sub-label in `faceplate-label` style, `"MP3 Metadata Editor"` as title
- Small `lcd-panel` showing brief instructions: `Drop MP3s onto the pads → tap to edit. Set session defaults, then export a zip.`
- Two action buttons, each with a companion LED:
  - `led-dim` + **Clear Batch** (disabled/dim when no tracks)
  - `led-green` + **Export Zip** (green when tracks are loaded, dim otherwise)

### Top-Right — LCD Track Display (new `TrackDisplay` component)

- Entire quadrant styled as `lcd-panel` (dark blue-black, scanline overlay, cyan/amber glow)
- Amber `faceplate-label`: `"Now Viewing"`
- Large cyan `lcd-text` track title
- Big vinyl-ring cover art circle (≥100px diameter) — shows album art or dim "NO ART" ring
- 2-column metadata grid showing: Artist, Album, Year, Genre, Track #, Disc, Album Artist, Comment — all in `lcd-text` style
- When no track is selected: shows `"— NO TRACK SELECTED —"` idle state in amber

### Bottom-Left — 4×4 Pad Grid (`TrackList`)

- Existing `TrackList` component — no functional changes
- Grid uses `grid-template-columns: repeat(4, 1fr)` with `min-width: 0` on each pad to prevent column size divergence
- Pad cells use `min-height: 0` and no `aspect-ratio` constraint at the grid level; pads fill their cell
- Empty pads act as the dropzone trigger: clicking an empty pad opens the file browser (`noClick` removed from the useDropzone config, click handler added to `EmptyPad`)
- The full pad area remains a drag-and-drop target

#### Pad content — simplified & stylish

Current pad content (title + artist/album sub-text + vinyl circle) is kept but the vinyl art circle is removed from pads to reduce visual noise. Pads show:
- Pad number (top-left, `pad-number` style)
- Status LED (top-right)
- Track title (center, bold)
- Artist name only (sub-text, no album — cleaner)

### Bottom-Right — Editor Panel (`TrackEditor` + `BatchDefaultsPanel`)

#### Mode Toggle

Two large full-width buttons at the top of the panel. Only one mode visible at a time:

| Button | Style when active | MPC name |
|--------|------------------|----------|
| Track editor | `led-amber` lit, amber border glow | **Program** |
| Batch defaults | `led-cyan` lit, cyan border glow | **Master** |

Each button: `Space Mono`, uppercase, `letter-spacing`, LED dot + label. Active button: pressed-in style (`inset` shadow, border glow). Inactive: raised, dim LED, muted text.

#### Program mode (TrackEditor)

- Every editable field row: `[LED] [label] [input]`
- **LED logic:** `led-cyan` when the effective field value is non-empty; `led-dim` when empty
- Cover art row: LED is `led-cyan` when art is loaded, `led-dim` otherwise
- A small "Reset Track" button at the bottom (rubber-pad style, muted red)
- The "✕ Close" button is removed — deselection happens by clicking the active pad again

#### Master mode (BatchDefaultsPanel)

- Same field-row layout as Program mode
- **LED logic:** `led-amber` when a default value is set; `led-dim` when not set
- Cover art row: LED is `led-amber` when a default cover is loaded
- Fields: Album, Artist, Album Artist, Year, Genre, Cover Art

---

## Component Changes

| Component | Change |
|-----------|--------|
| `AppShell` | Replace vertical stack with chassis grid; add `TrackDisplay`; pass `selectedTrack` to it |
| `ExportToolbar` | Absorbed into top-left quadrant of `AppShell` (or extract as `BrandPanel`) |
| `TrackList` | Minor: remove `aspect-ratio` from pad, add click-to-open on `EmptyPad` |
| `TrackCard` | Remove vinyl art circle; show title + artist only |
| `TrackEditor` | Add `Program`/`Master` mode toggle; remove `onClose` prop (deselect via pad); add per-field LED props |
| `BatchDefaultsPanel` | Move inside `TrackEditor` as the "Master" mode; add per-field LEDs |
| `DropzonePanel` | Deleted — dropzone behavior moves into `TrackList` empty pads + drag-over the full pad area |
| `TrackDisplay` | New component — top-right LCD readout |

---

## Styling Notes

- The `index.css` custom classes (`mpc-pad`, `lcd-panel`, `rubber-pad`, etc.) are kept and extended — no wholesale rewrite
- Add `.mpc-chassis` class to `index.css` for the outer chassis container
- The `aspect-ratio: 1` on `.mpc-pad` is removed; pads fill their grid cell
- LEDs in field rows use existing `.led`, `.led-amber`, `.led-dim` classes; add new `.led-cyan` (color: `#7ab8d4`, same glow pattern as other LEDs) to `index.css`

---

## Out of Scope

- No changes to metadata parsing, export, or validation logic
- No new fields added
- No mobile/responsive layout changes (app is personal use, desktop only)
- `InlineNotice` component kept as-is, rendered inside the top-left quadrant below the action buttons
