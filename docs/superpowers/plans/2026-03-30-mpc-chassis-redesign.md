# MPC Chassis Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reshape the vertical-stack MP3 editor into a four-quadrant MPC 60–style chassis with a brand panel, LCD track display, pad grid, and an editor panel with Program/Master mode toggle.

**Architecture:** Replace `AppShell`'s vertical stack with a CSS Grid chassis. All existing business logic is unchanged. UI is reorganised across seven tasks: CSS → new component → two component updates → one major rewrite → AppShell rewrite → cleanup.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vite, Vitest + @testing-library/react

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Modify | `src/index.css` | Add `.mpc-chassis`, `.led-cyan`, `.screw-bl/.screw-br`; fix `.mpc-pad` |
| Create | `src/components/TrackDisplay.tsx` | Top-right LCD readout of selected track |
| Modify | `src/components/TrackCard.tsx` | Remove vinyl circle; show title + artist only |
| Modify | `src/components/TrackCard.test.tsx` | Keep passing after TrackCard change |
| Modify | `src/components/TrackList.tsx` | Pass `open()` to EmptyPad; make EmptyPad a button |
| Modify | `src/components/TrackEditor.tsx` | Program/Master toggle; per-field LEDs; absorb batch defaults; remove `onClose` |
| Modify | `src/app/AppShell.tsx` | Four-quadrant chassis grid; always render TrackEditor; inline brand panel |
| Delete | `src/components/ExportToolbar.tsx` | Absorbed into AppShell brand panel |
| Delete | `src/components/DropzonePanel.tsx` | Replaced by EmptyPad click + drag-over TrackList |
| Delete | `src/components/BatchDefaultsPanel.tsx` | Absorbed into TrackEditor Master mode |

---

## Task 1: CSS Additions

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Add `.led-cyan`, `.mpc-chassis`, screw bottom classes, and fix `.mpc-pad`**

  Open `src/index.css` and add/update the following blocks. Insert them in the logical position alongside the existing led and mpc-pad rules.

  After the `.led-green` block, add:
  ```css
  .led-cyan {
    background: #7ab8d4;
    box-shadow: 0 0 5px #7ab8d4, 0 0 10px rgba(122, 184, 212, 0.3);
  }
  ```

  After the existing `.screw-tr` rule, add:
  ```css
  .screw-bl { left: 9px; bottom: 9px; top: auto; }
  .screw-br { right: 9px; bottom: 9px; top: auto; }
  ```

  In `.mpc-pad`, replace `aspect-ratio: 1;` with `min-width: 0; min-height: 0;`
  (pads now fill the grid cell rather than constraining it to a square)

  Add at the end of `src/index.css`:
  ```css
  /* ── MPC Chassis container ────────────────────────── */
  .mpc-chassis {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
    gap: 20px;
    padding: 24px;
    background: #1e1e22;
    background-image:
      repeating-linear-gradient(
        90deg,
        transparent, transparent 1px,
        rgba(255, 255, 255, 0.008) 1px,
        rgba(255, 255, 255, 0.008) 2px
      );
    border-radius: 0;
    min-height: 100vh;
    position: relative;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.06),
      inset 0 -1px 0 rgba(0, 0, 0, 0.4);
  }

  /* ── Knob decoration ──────────────────────────────── */
  .knob-decor {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
    background: radial-gradient(circle at 35% 35%, #3a3a40, #1a1a1e);
    border: 2px solid #0e0e12;
    box-shadow:
      inset 0 2px 4px rgba(255, 255, 255, 0.06),
      inset 0 -1px 2px rgba(0, 0, 0, 0.5),
      0 2px 8px rgba(0, 0, 0, 0.7);
  }
  ```

  Also update `.mpc-pad-empty` cursor from `cursor: default` to `cursor: pointer`.

- [ ] **Step 2: Verify no regressions by running existing tests**

  ```bash
  cd /Users/aminmiri/Music/mp3-metadata-editor && npm run test:run
  ```
  Expected: all existing tests pass (CSS changes don't break JS tests).

- [ ] **Step 3: Commit**

  ```bash
  git add src/index.css
  git commit -m "feat: add .mpc-chassis, .led-cyan, screw-bl/br; fix mpc-pad for grid layout"
  ```

---

## Task 2: Create TrackDisplay Component

**Files:**
- Create: `src/components/TrackDisplay.tsx`

- [ ] **Step 1: Create the component**

  Create `src/components/TrackDisplay.tsx` with this full content:

  ```tsx
  import type { TrackRecord } from '../lib/types';

  type TrackDisplayProps = {
    track: TrackRecord | null;
  };

  export function TrackDisplay({ track }: TrackDisplayProps) {
    if (!track) {
      return (
        <div
          className="lcd-panel flex flex-col items-center justify-center gap-3"
          style={{ padding: '20px', minHeight: '180px' }}
        >
          <p
            className="lcd-amber"
            style={{ fontSize: '0.7rem', letterSpacing: '0.25em', textTransform: 'uppercase' }}
          >
            — No Track —
          </p>
          <p className="lcd-text" style={{ fontSize: '0.58rem', opacity: 0.4 }}>
            Tap a pad to load
          </p>
        </div>
      );
    }

    const { effective, original } = track;
    const title = effective.title || original.fileName.replace(/\.mp3$/i, '');

    return (
      <div className="lcd-panel flex flex-col gap-3" style={{ padding: '20px' }}>
        <p
          className="lcd-amber"
          style={{ fontSize: '0.5rem', letterSpacing: '0.25em', textTransform: 'uppercase', position: 'relative', zIndex: 1 }}
        >
          Now Viewing
        </p>
        <p
          className="lcd-text font-bold truncate"
          style={{ fontSize: '1.05rem', position: 'relative', zIndex: 1 }}
        >
          {title}
        </p>

        <div className="flex gap-4 items-start" style={{ position: 'relative', zIndex: 1, flex: 1 }}>
          {/* Cover art — large vinyl circle */}
          {effective.coverArt ? (
            <img
              src={effective.coverArt.previewUrl}
              alt={title}
              className="art-vinyl object-cover flex-shrink-0"
              style={{ width: '100px', height: '100px' }}
            />
          ) : (
            <div
              className="art-vinyl flex-shrink-0 flex items-center justify-center"
              style={{ width: '100px', height: '100px', background: '#0a1520' }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.42rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#2a4a5a',
                }}
              >
                No Art
              </span>
            </div>
          )}

          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 flex-1 overflow-hidden">
            {(
              [
                ['Artist', effective.artist],
                ['Album', effective.album],
                ['Year', effective.year],
                ['Genre', effective.genre],
                ['Track', effective.trackNumber],
                ['Disc', effective.discNumber],
                ['Alb. Artist', effective.albumArtist],
                ['Comment', effective.comment],
              ] as [string, string][]
            ).map(([key, val]) => (
              <div key={key} className="overflow-hidden">
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.42rem',
                    color: '#4a7a8a',
                    textTransform: 'uppercase',
                    letterSpacing: '0.15em',
                    display: 'block',
                  }}
                >
                  {key}
                </span>
                <span
                  className="lcd-text block truncate"
                  style={{ fontSize: '0.62rem' }}
                >
                  {val || '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  ```

- [ ] **Step 2: Run tests to confirm nothing is broken**

  ```bash
  npm run test:run
  ```
  Expected: all tests pass.

- [ ] **Step 3: Commit**

  ```bash
  git add src/components/TrackDisplay.tsx
  git commit -m "feat: add TrackDisplay LCD component for top-right quadrant"
  ```

---

## Task 3: Simplify TrackCard

**Files:**
- Modify: `src/components/TrackCard.tsx`
- Modify: `src/components/TrackCard.test.tsx`

- [ ] **Step 1: Rewrite TrackCard — remove vinyl circle, show title + artist only**

  Replace the entire contents of `src/components/TrackCard.tsx` with:

  ```tsx
  import type { TrackRecord } from '../lib/types';

  type TrackCardProps = {
    track: TrackRecord;
    index: number;
    isSelected: boolean;
    onSelect: () => void;
  };

  export function TrackCard({ track, index, isSelected, onSelect }: TrackCardProps) {
    const hasWarning = track.status.parseWarning;
    const hasError = !!track.status.exportError;

    const padClass = [
      'mpc-pad',
      isSelected ? 'mpc-pad-active' : '',
      !isSelected && hasError ? 'mpc-pad-error' : '',
      !isSelected && hasWarning && !hasError ? 'mpc-pad-warning' : '',
    ]
      .filter(Boolean)
      .join(' ');

    const title = track.effective.title || track.original.fileName.replace(/\.mp3$/i, '');
    const artist = track.effective.artist;

    return (
      <button type="button" className={padClass} onClick={onSelect}>
        <span className="pad-number">{String(index + 1).padStart(2, '0')}</span>

        {/* Status LED */}
        <span style={{ position: 'absolute', top: '7px', right: '8px' }}>
          {hasError ? (
            <span className="led led-red" />
          ) : hasWarning ? (
            <span className="led led-amber" />
          ) : isSelected ? (
            <span className="led led-green" />
          ) : (
            <span className="led led-dim" />
          )}
        </span>

        {/* Track info */}
        <div style={{ width: '100%', textAlign: 'center', overflow: 'hidden', padding: '0 6px' }}>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: 'clamp(0.55rem, 1.1vw, 0.72rem)',
              color: isSelected ? '#e8d8a0' : '#c8c4b8',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.3,
              textShadow: isSelected ? '0 0 8px rgba(196,164,74,0.4)' : 'none',
            }}
          >
            {title}
          </p>
          {artist && (
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(0.42rem, 0.8vw, 0.54rem)',
                color: isSelected ? '#9a8840' : '#5a5850',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: 1.3,
                marginTop: '2px',
              }}
            >
              {artist}
            </p>
          )}
        </div>
      </button>
    );
  }
  ```

- [ ] **Step 2: Run existing tests — confirm they still pass**

  ```bash
  npm run test:run
  ```
  Expected: both TrackCard tests pass (click and title display).

- [ ] **Step 3: Commit**

  ```bash
  git add src/components/TrackCard.tsx
  git commit -m "refactor: simplify TrackCard — remove vinyl circle, show title + artist only"
  ```

---

## Task 4: TrackList — Empty Pad Opens File Browser

**Files:**
- Modify: `src/components/TrackList.tsx`

- [ ] **Step 1: Update TrackList to expose `open` and pass it to EmptyPad**

  Replace the entire contents of `src/components/TrackList.tsx` with:

  ```tsx
  import { useDropzone } from 'react-dropzone';
  import type { TrackRecord } from '../lib/types';
  import { TrackCard } from './TrackCard';

  const PAD_COUNT = 16;

  type TrackListProps = {
    tracks: TrackRecord[];
    selectedTrackId: string | null;
    onSelectTrack: (trackId: string) => void;
    onDropFiles: (files: File[]) => void;
    isDropDisabled: boolean;
  };

  export function TrackList({
    tracks,
    selectedTrackId,
    onSelectTrack,
    onDropFiles,
    isDropDisabled,
  }: TrackListProps) {
    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
      accept: { 'audio/mpeg': ['.mp3'] },
      disabled: isDropDisabled,
      noKeyboard: false,
      noClick: true,
      onDrop: (acceptedFiles, fileRejections) => {
        onDropFiles([...acceptedFiles, ...fileRejections.map((r) => r.file)]);
      },
    });

    const emptySlots = Math.max(0, PAD_COUNT - tracks.length);

    return (
      <section {...getRootProps()} className="outline-none flex flex-col gap-3">
        <input {...getInputProps()} />

        {/* Bank label */}
        <div className="flex items-center justify-between">
          <p className="faceplate-label" style={{ color: isDragActive ? '#7ab8d4' : undefined }}>
            {isDragActive ? '>> Drop to load <<' : `Bank A · ${tracks.length} / ${PAD_COUNT}`}
          </p>
          <p className="faceplate-label">Tap pad to edit</p>
        </div>

        <div
          className="grid grid-cols-4 gap-2 flex-1"
          style={
            isDragActive
              ? { outline: '2px dashed #7ab8d4', outlineOffset: '6px', borderRadius: '8px' }
              : undefined
          }
        >
          {tracks.map((track, index) => (
            <TrackCard
              key={track.id}
              track={track}
              index={index}
              isSelected={track.id === selectedTrackId}
              onSelect={() => onSelectTrack(track.id)}
            />
          ))}

          {Array.from({ length: emptySlots }).map((_, i) => (
            <EmptyPad
              key={`empty-${i}`}
              number={tracks.length + i + 1}
              onOpen={open}
              disabled={isDropDisabled}
            />
          ))}
        </div>
      </section>
    );
  }

  function EmptyPad({
    number,
    onOpen,
    disabled,
  }: {
    number: number;
    onOpen: () => void;
    disabled: boolean;
  }) {
    return (
      <button
        type="button"
        className="mpc-pad mpc-pad-empty"
        onClick={onOpen}
        disabled={disabled}
        aria-label={`Load tracks into pad ${number}`}
      >
        <span className="pad-number">{String(number).padStart(2, '0')}</span>
        <div
          style={{
            width: '36%',
            aspectRatio: '1',
            borderRadius: '50%',
            background: '#141416',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.7)',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.46rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#2a2a2e',
          }}
        >
          — empty —
        </span>
      </button>
    );
  }
  ```

- [ ] **Step 2: Run tests**

  ```bash
  npm run test:run
  ```
  Expected: all tests pass.

- [ ] **Step 3: Commit**

  ```bash
  git add src/components/TrackList.tsx
  git commit -m "feat: empty pads open file browser on click"
  ```

---

## Task 5: Rewrite TrackEditor with Program/Master Toggle and Field LEDs

**Files:**
- Modify: `src/components/TrackEditor.tsx`

- [ ] **Step 1: Replace TrackEditor with the new version**

  Replace the entire contents of `src/components/TrackEditor.tsx` with:

  ```tsx
  import { useState } from 'react';
  import type { BatchDefaults, EditableTagFields, TrackOverrides } from '../lib/types';

  type TrackEditorProps = {
    // Program mode
    hasTrack: boolean;
    trackTitle: string;
    effective: EditableTagFields;
    overrides: TrackOverrides;
    onTextChange: (key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
    onClearField: (key: keyof EditableTagFields) => void;
    onCoverChange: (file: File | null) => void;
    onResetTrack: () => void;
    // Master mode
    defaults: BatchDefaults;
    coverName: string;
    onDefaultTextChange: (
      key: Exclude<keyof BatchDefaults, 'coverArt'>,
      value: string | undefined
    ) => void;
    onDefaultCoverChange: (file: File | null) => void;
    onClearDefaultCover: () => void;
  };

  const PROGRAM_FIELDS: Array<{
    key: Exclude<keyof EditableTagFields, 'coverArt'>;
    label: string;
    placeholder: string;
    textarea?: boolean;
  }> = [
    { key: 'title',       label: 'Title',      placeholder: 'Track title' },
    { key: 'artist',      label: 'Artist',     placeholder: 'Artist name' },
    { key: 'album',       label: 'Album',      placeholder: 'Album title' },
    { key: 'albumArtist', label: 'Alb. Artist',placeholder: 'Album artist' },
    { key: 'trackNumber', label: 'Track #',    placeholder: '1' },
    { key: 'discNumber',  label: 'Disc #',     placeholder: '1' },
    { key: 'year',        label: 'Year',       placeholder: '2026' },
    { key: 'genre',       label: 'Genre',      placeholder: 'Genre' },
    { key: 'comment',     label: 'Comment',    placeholder: 'Notes', textarea: true },
  ];

  const MASTER_FIELDS: Array<{
    key: Exclude<keyof BatchDefaults, 'coverArt'>;
    label: string;
    placeholder: string;
  }> = [
    { key: 'album',       label: 'Album',      placeholder: 'Apply to all tracks' },
    { key: 'artist',      label: 'Artist',     placeholder: 'Apply to all tracks' },
    { key: 'albumArtist', label: 'Alb. Artist',placeholder: 'Compilations' },
    { key: 'year',        label: 'Year',       placeholder: '2026' },
    { key: 'genre',       label: 'Genre',      placeholder: 'Ambient, Jazz…' },
  ];

  export function TrackEditor({
    hasTrack,
    trackTitle,
    effective,
    overrides,
    onTextChange,
    onClearField,
    onCoverChange,
    onResetTrack,
    defaults,
    coverName,
    onDefaultTextChange,
    onDefaultCoverChange,
    onClearDefaultCover,
  }: TrackEditorProps) {
    const [mode, setMode] = useState<'program' | 'master'>('program');

    return (
      <div className="editor-panel flex flex-col gap-3 overflow-hidden" style={{ padding: '16px' }}>
        {/* ── Mode Toggle ── */}
        <div className="flex gap-2">
          <button
            type="button"
            data-testid="mode-program"
            onClick={() => setMode('program')}
            className="flex-1 flex items-center justify-center gap-2 rounded border font-bold transition-all duration-100"
            style={{
              padding: '10px 8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.58rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              ...(mode === 'program'
                ? {
                    background: '#1e1e14',
                    borderColor: '#c4a44a',
                    color: '#c4a44a',
                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(196,164,74,0.12)',
                  }
                : {
                    background: '#1a1a1e',
                    borderColor: '#2a2a2e',
                    color: '#4a4840',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -2px 0 rgba(0,0,0,0.3), 0 3px 8px rgba(0,0,0,0.4)',
                  }),
            }}
          >
            <span className={`led ${mode === 'program' ? 'led-amber' : 'led-dim'}`} />
            Program
          </button>
          <button
            type="button"
            data-testid="mode-master"
            onClick={() => setMode('master')}
            className="flex-1 flex items-center justify-center gap-2 rounded border font-bold transition-all duration-100"
            style={{
              padding: '10px 8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.58rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              ...(mode === 'master'
                ? {
                    background: '#0e1e2e',
                    borderColor: '#7ab8d4',
                    color: '#7ab8d4',
                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(122,184,212,0.12)',
                  }
                : {
                    background: '#1a1a1e',
                    borderColor: '#2a2a2e',
                    color: '#4a4840',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.04), inset 0 -2px 0 rgba(0,0,0,0.3), 0 3px 8px rgba(0,0,0,0.4)',
                  }),
            }}
          >
            <span className={`led ${mode === 'master' ? 'led-cyan' : 'led-dim'}`} />
            Master
          </button>
        </div>

        {/* ── Panel content ── */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {mode === 'program' ? (
            <ProgramMode
              hasTrack={hasTrack}
              trackTitle={trackTitle}
              effective={effective}
              overrides={overrides}
              onTextChange={onTextChange}
              onClearField={onClearField}
              onCoverChange={onCoverChange}
              onResetTrack={onResetTrack}
            />
          ) : (
            <MasterMode
              defaults={defaults}
              coverName={coverName}
              onDefaultTextChange={onDefaultTextChange}
              onDefaultCoverChange={onDefaultCoverChange}
              onClearDefaultCover={onClearDefaultCover}
            />
          )}
        </div>
      </div>
    );
  }

  // ── Program (per-track edit) ──────────────────────────────

  type ProgramModeProps = {
    hasTrack: boolean;
    trackTitle: string;
    effective: EditableTagFields;
    overrides: TrackOverrides;
    onTextChange: (key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
    onClearField: (key: keyof EditableTagFields) => void;
    onCoverChange: (file: File | null) => void;
    onResetTrack: () => void;
  };

  function ProgramMode({
    hasTrack,
    trackTitle,
    effective,
    overrides,
    onTextChange,
    onClearField,
    onCoverChange,
    onResetTrack,
  }: ProgramModeProps) {
    if (!hasTrack) {
      return (
        <div className="flex flex-col items-center justify-center gap-3" style={{ padding: '24px 0' }}>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.58rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#3a3830',
            }}
          >
            — No pad selected —
          </p>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.52rem',
              color: '#2a2a2e',
            }}
          >
            Tap a pad to program it
          </p>
        </div>
      );
    }

    const hasOverride = (key: keyof EditableTagFields) =>
      Object.prototype.hasOwnProperty.call(overrides, key);

    return (
      <div className="flex flex-col gap-2">
        {/* Track title header */}
        <div className="flex items-center gap-2" style={{ marginBottom: '4px' }}>
          <span className="led led-green" />
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#e8e4d8',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {trackTitle}
          </p>
        </div>

        {/* Text fields */}
        {PROGRAM_FIELDS.map((field) => {
          const value = effective[field.key] as string;
          const lit = value.trim().length > 0;

          return (
            <div key={field.key} className="flex items-start gap-2">
              <span
                className={`led ${lit ? 'led-cyan' : 'led-dim'}`}
                style={{ marginTop: '8px', flexShrink: 0 }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
                  <label
                    htmlFor={`prog-${field.key}`}
                    className="faceplate-label"
                  >
                    {field.label}
                  </label>
                  {hasOverride(field.key) && (
                    <button
                      type="button"
                      onClick={() => onClearField(field.key)}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.5rem',
                        fontWeight: 700,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: '#c4a44a',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      ✕ clear
                    </button>
                  )}
                </div>
                {field.textarea ? (
                  <textarea
                    id={`prog-${field.key}`}
                    value={value}
                    onChange={(e) => onTextChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    rows={2}
                    className="recessed-input w-full"
                    style={{ padding: '5px 8px', resize: 'vertical' }}
                  />
                ) : (
                  <input
                    id={`prog-${field.key}`}
                    value={value}
                    onChange={(e) => onTextChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="recessed-input w-full"
                    style={{ padding: '5px 8px' }}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Cover art row */}
        <div className="flex items-center gap-2" style={{ marginTop: '4px' }}>
          <span
            className={`led ${effective.coverArt ? 'led-cyan' : 'led-dim'}`}
            style={{ flexShrink: 0 }}
          />
          <div className="flex-1 min-w-0">
            <p className="faceplate-label" style={{ marginBottom: '4px' }}>Cover Art</p>
            <div className="flex items-center gap-2 flex-wrap">
              {effective.coverArt ? (
                <img
                  src={effective.coverArt.previewUrl}
                  alt="Track cover"
                  className="art-vinyl object-cover flex-shrink-0"
                  style={{ width: '40px', height: '40px' }}
                />
              ) : (
                <div
                  className="art-vinyl flex-shrink-0 flex items-center justify-center"
                  style={{ width: '40px', height: '40px', background: '#141418' }}
                >
                  <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.4rem' }}>
                    No Art
                  </span>
                </div>
              )}
              <label className="rubber-pad cursor-pointer bg-[#1a1e2e] px-2 py-1 font-['DM_Sans'] text-xs font-bold text-[#7ab8d4]">
                Load
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => onCoverChange(e.target.files?.[0] ?? null)}
                />
              </label>
              {hasOverride('coverArt') && (
                <button
                  type="button"
                  onClick={() => onClearField('coverArt')}
                  className="rubber-pad bg-[#2a2a2e] px-2 py-1 font-['DM_Sans'] text-xs font-semibold text-[#7a7870]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Reset track */}
        <button
          type="button"
          onClick={onResetTrack}
          className="rubber-pad self-start bg-[#2a1a1a] font-['DM_Sans'] text-xs font-semibold text-[#7a4a3a]"
          style={{ padding: '5px 12px', marginTop: '4px' }}
        >
          Reset Track
        </button>
      </div>
    );
  }

  // ── Master (session defaults) ─────────────────────────────

  type MasterModeProps = {
    defaults: BatchDefaults;
    coverName: string;
    onDefaultTextChange: (
      key: Exclude<keyof BatchDefaults, 'coverArt'>,
      value: string | undefined
    ) => void;
    onDefaultCoverChange: (file: File | null) => void;
    onClearDefaultCover: () => void;
  };

  function MasterMode({
    defaults,
    coverName,
    onDefaultTextChange,
    onDefaultCoverChange,
    onClearDefaultCover,
  }: MasterModeProps) {
    return (
      <div className="flex flex-col gap-2">
        <p
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.52rem',
            color: '#5a5850',
            lineHeight: 1.6,
            marginBottom: '4px',
          }}
        >
          Defaults apply to tracks without a per-track override.
        </p>

        {/* Text fields */}
        {MASTER_FIELDS.map((field) => {
          const value = (defaults[field.key] as string | undefined) ?? '';
          const lit = value.trim().length > 0;

          return (
            <div key={field.key} className="flex items-start gap-2">
              <span
                className={`led ${lit ? 'led-amber' : 'led-dim'}`}
                style={{ marginTop: '8px', flexShrink: 0 }}
              />
              <label className="flex-1 min-w-0 flex flex-col gap-1">
                <span className="faceplate-label">{field.label}</span>
                <input
                  value={value}
                  onChange={(e) =>
                    onDefaultTextChange(
                      field.key,
                      e.target.value.trim() === '' ? undefined : e.target.value
                    )
                  }
                  placeholder={field.placeholder}
                  className="recessed-input w-full"
                  style={{ padding: '5px 8px' }}
                />
              </label>
            </div>
          );
        })}

        {/* Cover art row */}
        <div className="flex items-center gap-2" style={{ marginTop: '4px' }}>
          <span
            className={`led ${defaults.coverArt ? 'led-amber' : 'led-dim'}`}
            style={{ flexShrink: 0 }}
          />
          <div className="flex-1 min-w-0">
            <p className="faceplate-label" style={{ marginBottom: '4px' }}>Default Cover</p>
            <div className="flex items-center gap-2 flex-wrap">
              {defaults.coverArt ? (
                <img
                  src={defaults.coverArt.previewUrl}
                  alt="Default cover"
                  className="art-vinyl object-cover flex-shrink-0"
                  style={{ width: '40px', height: '40px' }}
                />
              ) : (
                <div
                  className="art-vinyl flex-shrink-0 flex items-center justify-center"
                  style={{ width: '40px', height: '40px', background: '#0e0e12' }}
                >
                  <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.4rem' }}>
                    No Art
                  </span>
                </div>
              )}
              <label className="rubber-pad cursor-pointer bg-[#1a2a1e] px-2 py-1 font-['DM_Sans'] text-xs font-semibold text-[#4a8a6a]">
                Load
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => onDefaultCoverChange(e.target.files?.[0] ?? null)}
                />
              </label>
              {defaults.coverArt && (
                <button
                  type="button"
                  onClick={onClearDefaultCover}
                  className="rubber-pad bg-[#2a2a2e] px-2 py-1 font-['DM_Sans'] text-xs font-semibold text-[#7a7870]"
                >
                  Clear
                </button>
              )}
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.52rem',
                  color: '#3a3830',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '100px',
                }}
              >
                {coverName || '— no file —'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  ```

- [ ] **Step 2: Run tests**

  ```bash
  npm run test:run
  ```
  Expected: all tests pass.

- [ ] **Step 3: Commit**

  ```bash
  git add src/components/TrackEditor.tsx
  git commit -m "feat: TrackEditor with Program/Master toggle and per-field LED indicators"
  ```

---

## Task 6: Rewrite AppShell with Chassis Grid

**Files:**
- Modify: `src/app/AppShell.tsx`

- [ ] **Step 1: Rewrite AppShell**

  Replace the entire contents of `src/app/AppShell.tsx` with:

  ```tsx
  import { saveAs } from 'file-saver';
  import { useEffect, useMemo, useRef, useState } from 'react';
  import { InlineNotice } from '../components/InlineNotice';
  import { TrackDisplay } from '../components/TrackDisplay';
  import { TrackEditor } from '../components/TrackEditor';
  import { TrackList } from '../components/TrackList';
  import { fileToArtworkValue, revokeArtworkValue } from '../lib/artwork';
  import { mapWithConcurrency } from '../lib/concurrency';
  import { exportTracksToZip } from '../lib/export';
  import {
    buildTrackRecord,
    computeEffectiveFields,
    parseTrackMetadata,
    recomputeTracks,
  } from '../lib/metadata';
  import type {
    BatchDefaults,
    EditableTagFields,
    Notice,
    TrackRecord,
  } from '../lib/types';
  import { SUPPORTED_COVER_MIME_TYPES } from '../lib/types';
  import { validateExport } from '../lib/validation';

  const EMPTY_EFFECTIVE: EditableTagFields = {
    title: '', artist: '', album: '', albumArtist: '',
    year: '', genre: '', comment: '', trackNumber: '', discNumber: '',
    coverArt: null,
  };

  function isLikelySafari() {
    if (typeof navigator === 'undefined') return false;
    const agent = navigator.userAgent;
    return /Safari/i.test(agent) && !/Chrome|Chromium|Android/i.test(agent);
  }

  export function AppShell() {
    const [defaults, setDefaults] = useState<BatchDefaults>({});
    const [tracks, setTracks] = useState<TrackRecord[]>([]);
    const [isParsing, setIsParsing] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [notices, setNotices] = useState<Notice[]>([]);
    const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
    const [defaultCoverName, setDefaultCoverName] = useState('');
    const cleanupRef = useRef<{ defaults: BatchDefaults; tracks: TrackRecord[] }>({
      defaults: {},
      tracks: [],
    });

    const safariHint = useMemo(() => isLikelySafari(), []);

    useEffect(() => {
      cleanupRef.current = { defaults, tracks };
    }, [defaults, tracks]);

    useEffect(() => {
      return () => {
        revokeArtworkValue(cleanupRef.current.defaults.coverArt ?? null);
        cleanupRef.current.tracks.forEach((track) => {
          revokeArtworkValue(track.original.coverArt);
          Object.values(track.overrides).forEach((value) => {
            if (value && typeof value === 'object' && 'previewUrl' in value) {
              revokeArtworkValue(value);
            }
          });
        });
      };
    }, []);

    function pushNotice(notice: Notice) {
      setNotices((current) => [...current, notice]);
    }

    function replaceDefaults(nextDefaults: BatchDefaults) {
      setDefaults(nextDefaults);
      setTracks((current) => recomputeTracks(current, nextDefaults));
    }

    async function handleDropFiles(files: File[]) {
      if (files.length === 0) return;
      const invalidFiles = files.filter((f) => !f.name.toLowerCase().endsWith('.mp3'));
      const mp3Files = files.filter((f) => f.name.toLowerCase().endsWith('.mp3'));
      if (invalidFiles.length > 0) {
        pushNotice({
          tone: 'warning',
          message: `${invalidFiles.length} file${invalidFiles.length === 1 ? '' : 's'} skipped. Only MP3 files are accepted.`,
        });
      }
      if (mp3Files.length === 0) return;

      setIsParsing(true);
      try {
        const parsedTracks = await mapWithConcurrency(mp3Files, 2, async (file) => {
          const original = await parseTrackMetadata(file);
          return buildTrackRecord(file, original, defaults);
        });
        setTracks((current) => [...current, ...parsedTracks]);
        const fallbackCount = parsedTracks.filter((t) => t.status.parseWarning).length;
        if (fallbackCount > 0) {
          pushNotice({
            tone: 'warning',
            message: `${fallbackCount} track${fallbackCount === 1 ? '' : 's'} had unreadable metadata. Fallback values were used.`,
          });
        }
      } finally {
        setIsParsing(false);
      }
    }

    function handleDefaultTextChange(
      key: Exclude<keyof BatchDefaults, 'coverArt'>,
      value: string | undefined
    ) {
      replaceDefaults({ ...defaults, [key]: value });
    }

    async function handleDefaultCoverChange(file: File | null) {
      if (!file) return;
      if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
        pushNotice({ tone: 'error', message: 'Cover art must be JPG, PNG, WebP, or GIF.' });
        return;
      }
      const nextArtwork = await fileToArtworkValue(file);
      revokeArtworkValue(defaults.coverArt ?? null);
      setDefaultCoverName(file.name);
      replaceDefaults({ ...defaults, coverArt: nextArtwork });
    }

    function clearDefaultCover() {
      revokeArtworkValue(defaults.coverArt ?? null);
      setDefaultCoverName('');
      const nextDefaults = { ...defaults };
      delete nextDefaults.coverArt;
      replaceDefaults(nextDefaults);
    }

    function updateTrack(trackId: string, updater: (track: TrackRecord) => TrackRecord) {
      setTracks((current) =>
        current.map((track) => {
          if (track.id !== trackId) return track;
          const updated = updater(track);
          return {
            ...updated,
            effective: computeEffectiveFields(updated.original, updated.overrides, defaults),
          };
        })
      );
    }

    function handleTrackTextChange(
      trackId: string,
      key: Exclude<keyof EditableTagFields, 'coverArt'>,
      value: string
    ) {
      updateTrack(trackId, (track) => ({
        ...track,
        overrides: { ...track.overrides, [key]: value },
        status: { ...track.status, exportError: undefined },
      }));
    }

    function handleClearTrackField(trackId: string, key: keyof EditableTagFields) {
      updateTrack(trackId, (track) => {
        const nextOverrides = { ...track.overrides };
        const maybeArtwork = nextOverrides[key];
        if (maybeArtwork && typeof maybeArtwork === 'object' && 'previewUrl' in maybeArtwork) {
          revokeArtworkValue(maybeArtwork);
        }
        delete nextOverrides[key];
        return { ...track, overrides: nextOverrides, status: { ...track.status, exportError: undefined } };
      });
    }

    async function handleTrackCoverChange(trackId: string, file: File | null) {
      if (!file) return;
      if (!SUPPORTED_COVER_MIME_TYPES.has(file.type)) {
        pushNotice({ tone: 'error', message: 'Cover art must be JPG, PNG, WebP, or GIF.' });
        return;
      }
      const artwork = await fileToArtworkValue(file);
      updateTrack(trackId, (track) => {
        const previous = track.overrides.coverArt;
        if (previous) revokeArtworkValue(previous);
        return { ...track, overrides: { ...track.overrides, coverArt: artwork } };
      });
    }

    function handleResetTrack(trackId: string) {
      updateTrack(trackId, (track) => {
        Object.values(track.overrides).forEach((value) => {
          if (value && typeof value === 'object' && 'previewUrl' in value) revokeArtworkValue(value);
        });
        return { ...track, overrides: {}, status: { ...track.status, exportError: undefined } };
      });
    }

    function handleClearBatch() {
      revokeArtworkValue(defaults.coverArt ?? null);
      tracks.forEach((track) => {
        revokeArtworkValue(track.original.coverArt);
        Object.values(track.overrides).forEach((value) => {
          if (value && typeof value === 'object' && 'previewUrl' in value) revokeArtworkValue(value);
        });
      });
      setDefaults({});
      setDefaultCoverName('');
      setTracks([]);
      setNotices([]);
      setSelectedTrackId(null);
    }

    async function handleExport() {
      const validationErrors = validateExport(tracks);
      if (validationErrors.length > 0) {
        setNotices(validationErrors.map((message) => ({ tone: 'error' as const, message })));
        return;
      }
      setIsExporting(true);
      setNotices([]);
      try {
        const result = await exportTracksToZip(tracks);
        saveAs(result.blob, result.fileName);
        const nextNotices: Notice[] = [
          {
            tone: 'success',
            message: `Exported ${result.trackCount} track${result.trackCount === 1 ? '' : 's'} to ${result.fileName}.`,
          },
        ];
        if (safariHint) {
          nextNotices.push({
            tone: 'info',
            message: 'Safari may open the zip in a new tab. Save with Cmd+S.',
          });
        }
        setNotices(nextNotices);
        setTracks((current) =>
          current.map((track) => ({
            ...track,
            status: { ...track.status, exportError: undefined },
          }))
        );
      } catch (error) {
        pushNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Export failed.' });
      } finally {
        setIsExporting(false);
      }
    }

    function handleSelectTrack(trackId: string) {
      setSelectedTrackId((current) => (current === trackId ? null : trackId));
    }

    const selectedTrack = tracks.find((t) => t.id === selectedTrackId) ?? null;

    return (
      <div className="mpc-chassis">
        {/* Corner screws */}
        <div className="screw-tl" />
        <div className="screw-tr" />
        <div className="screw-bl" />
        <div className="screw-br" />

        {/* ── TOP LEFT: Brand + Controls ── */}
        <div className="panel flex flex-col gap-4" style={{ padding: '20px' }}>
          <div className="flex items-center gap-4">
            <div className="knob-decor" />
            <div>
              <p className="faceplate-label">Yara's</p>
              <h1
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: '#e8e4d8',
                  marginTop: '2px',
                  lineHeight: 1.2,
                }}
              >
                MP3 Metadata Editor
              </h1>
            </div>
          </div>

          <div className="lcd-panel" style={{ padding: '10px 14px' }}>
            <p className="lcd-text" style={{ fontSize: '0.6rem', lineHeight: 1.7 }}>
              {isParsing
                ? 'Reading files…'
                : tracks.length === 0
                ? 'Drop MP3s onto the pads → tap to edit.'
                : `${tracks.length} track${tracks.length === 1 ? '' : 's'} loaded · tap a pad to program.`}
            </p>
          </div>

          {/* Notices */}
          {notices.length > 0 && (
            <div className="flex flex-col gap-2">
              {notices.map((notice, i) => (
                <InlineNotice key={`${notice.message}-${i}`} notice={notice} />
              ))}
            </div>
          )}

          {/* Action buttons — pushed to bottom */}
          <div className="flex gap-3 flex-wrap mt-auto">
            <button
              type="button"
              onClick={handleClearBatch}
              disabled={tracks.length === 0 || isExporting}
              className="rubber-pad flex items-center gap-2 bg-[#2e2e34] font-semibold text-[#9a9890] hover:text-[#e8e4d8] disabled:opacity-35"
              style={{ padding: '8px 16px', fontSize: '0.78rem' }}
            >
              <span className={`led ${tracks.length > 0 && !isExporting ? 'led-red' : 'led-dim'}`} />
              Clear Batch
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={tracks.length === 0 || isExporting}
              className="rubber-pad flex items-center gap-2 bg-[#1e3828] font-bold text-[#4a8a6a] hover:text-[#6ab88a] disabled:opacity-35"
              style={{ padding: '8px 16px', fontSize: '0.78rem' }}
            >
              <span className={`led ${tracks.length > 0 && !isExporting ? 'led-green' : 'led-dim'}`} />
              {isExporting ? 'Building Zip…' : 'Export Zip'}
            </button>
          </div>
        </div>

        {/* ── TOP RIGHT: LCD Track Display ── */}
        <TrackDisplay track={selectedTrack} />

        {/* ── BOTTOM LEFT: Pad Grid ── */}
        <div className="section-panel" style={{ padding: '14px', overflow: 'hidden' }}>
          <TrackList
            tracks={tracks}
            selectedTrackId={selectedTrackId}
            onSelectTrack={handleSelectTrack}
            onDropFiles={handleDropFiles}
            isDropDisabled={isParsing || isExporting}
          />
        </div>

        {/* ── BOTTOM RIGHT: Editor Panel ── */}
        <TrackEditor
          hasTrack={selectedTrack !== null}
          trackTitle={
            selectedTrack?.effective.title ||
            selectedTrack?.original.fileName.replace(/\.mp3$/i, '') ||
            ''
          }
          effective={selectedTrack?.effective ?? EMPTY_EFFECTIVE}
          overrides={selectedTrack?.overrides ?? {}}
          onTextChange={(key, value) =>
            selectedTrack && handleTrackTextChange(selectedTrack.id, key, value)
          }
          onClearField={(key) =>
            selectedTrack && handleClearTrackField(selectedTrack.id, key)
          }
          onCoverChange={(file) =>
            selectedTrack && handleTrackCoverChange(selectedTrack.id, file)
          }
          onResetTrack={() => selectedTrack && handleResetTrack(selectedTrack.id)}
          defaults={defaults}
          coverName={defaultCoverName}
          onDefaultTextChange={handleDefaultTextChange}
          onDefaultCoverChange={handleDefaultCoverChange}
          onClearDefaultCover={clearDefaultCover}
        />
      </div>
    );
  }
  ```

- [ ] **Step 2: Run tests**

  ```bash
  npm run test:run
  ```
  Expected: all tests pass.

- [ ] **Step 3: Start dev server and visually verify the layout**

  ```bash
  npm run dev
  ```
  Check in the browser:
  - Four quadrants fill the viewport, no scroll
  - Top-left shows brand + buttons
  - Top-right shows "— No Track —" idle state
  - Bottom-left shows 4×4 pad grid with equal columns
  - Bottom-right shows Program/Master toggle buttons
  - Clicking an empty pad opens a file browser dialog

- [ ] **Step 4: Commit**

  ```bash
  git add src/app/AppShell.tsx
  git commit -m "feat: four-quadrant MPC chassis layout in AppShell"
  ```

---

## Task 7: Delete Unused Components

**Files:**
- Delete: `src/components/ExportToolbar.tsx`
- Delete: `src/components/DropzonePanel.tsx`
- Delete: `src/components/BatchDefaultsPanel.tsx`

- [ ] **Step 1: Delete the three files**

  ```bash
  rm src/components/ExportToolbar.tsx src/components/DropzonePanel.tsx src/components/BatchDefaultsPanel.tsx
  ```

- [ ] **Step 2: Run build to confirm no dangling imports**

  ```bash
  npm run build
  ```
  Expected: build succeeds with no TypeScript errors.

- [ ] **Step 3: Run tests one final time**

  ```bash
  npm run test:run
  ```
  Expected: all tests pass.

- [ ] **Step 4: Final commit**

  ```bash
  git add -A
  git commit -m "chore: delete ExportToolbar, DropzonePanel, BatchDefaultsPanel (absorbed into chassis layout)"
  ```

---

## Self-Review Notes

- **Spec coverage:** All seven sections covered — chassis grid ✓, brand panel ✓, LCD display ✓, pad simplification ✓, empty pad click ✓, Program/Master toggle ✓, per-field LEDs ✓, `.led-cyan` addition ✓, `DropzonePanel` removal ✓, `onClose` removal ✓
- **Types:** `EMPTY_EFFECTIVE` uses the exact shape of `EditableTagFields` from `types.ts` — all 10 fields present
- **`onClose` removal:** Removed from `TrackEditor` props and not passed from `AppShell`. Deselection still works via pad toggle in `handleSelectTrack`
- **`BatchDefaults` key type:** `Exclude<keyof BatchDefaults, 'coverArt'>` matches `'album' | 'artist' | 'albumArtist' | 'year' | 'genre'` — consistent across `MasterMode` and `AppShell`
- **`led-cyan` in `InlineNotice`:** `InlineNotice` uses `ledClass: 'led'` for `info` tone (no colour class) — unaffected by adding `.led-cyan`
