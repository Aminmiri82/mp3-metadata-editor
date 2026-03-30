import { useState } from 'react';
import { sfxClick } from '../lib/useSfx';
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
  { key: 'artist',      label: 'Artist',      placeholder: 'Artist name' },
  { key: 'album',       label: 'Album',       placeholder: 'Album title' },
  { key: 'albumArtist', label: 'Alb. Artist', placeholder: 'Album artist' },
  { key: 'genre',       label: 'Genre',       placeholder: 'Genre' },
  { key: 'comment',     label: 'Comment',     placeholder: 'Notes', textarea: true },
];

const MASTER_FIELDS: Array<{
  key: Exclude<keyof BatchDefaults, 'coverArt'>;
  label: string;
  placeholder: string;
}> = [
  { key: 'artist',      label: 'Artist',      placeholder: 'Apply to all tracks' },
  { key: 'albumArtist', label: 'Alb. Artist', placeholder: 'Compilations' },
  { key: 'year',        label: 'Year',        placeholder: '2026' },
  { key: 'genre',       label: 'Genre',       placeholder: 'Ambient, Jazz…' },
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
    <div className="editor-panel flex flex-col gap-3 overflow-hidden" style={{ padding: '16px', minHeight: 0 }}>
      {/* ── Mode Toggle ── */}
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          data-testid="mode-program"
          onClick={() => { sfxClick(); setMode('program'); }}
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
                  boxShadow:
                    'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(196,164,74,0.12)',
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
          onClick={() => { sfxClick(); setMode('master'); }}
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
                  boxShadow:
                    'inset 0 2px 6px rgba(0,0,0,0.4), 0 0 12px rgba(122,184,212,0.12)',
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
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#3a3a40 transparent', minHeight: 0, padding: '4px 4px 0', margin: '-4px -4px 0' }}>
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

// ── Program (per-track edit) ──────────────────────────────────────────────────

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
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.52rem', color: '#2a2a2e' }}>
          Tap a pad to program it
        </p>
      </div>
    );
  }

  const hasOverride = (key: keyof EditableTagFields) =>
    Object.prototype.hasOwnProperty.call(overrides, key);

  return (
    <div className="flex flex-col gap-2">
      {/* Cover art + Title inline */}
      <div className="flex items-start gap-3" style={{ marginBottom: '2px' }}>
        <label
          style={{ cursor: 'pointer', position: 'relative', flexShrink: 0, borderRadius: '50%' }}
          title="Click to change cover art"
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            style={{ display: 'none' }}
            onChange={(e) => onCoverChange(e.target.files?.[0] ?? null)}
          />
          {effective.coverArt ? (
            <img
              src={effective.coverArt.previewUrl}
              alt="Track cover"
              className="art-vinyl object-cover"
              style={{ width: '54px', height: '54px' }}
            />
          ) : (
            <div
              className="art-vinyl flex items-center justify-center"
              style={{ width: '54px', height: '54px', background: '#141418' }}
            >
              <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.36rem' }}>
                No Art
              </span>
            </div>
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 120ms ease',
            }}
            className="cover-hover-overlay"
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.4rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0)',
                transition: 'color 120ms ease',
                fontWeight: 700,
              }}
              className="cover-hover-text"
            >
              Edit
            </span>
          </div>
        </label>
        <div className="min-w-0 flex-1" style={{ paddingTop: '4px' }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
            <label htmlFor="prog-title" className="faceplate-label">
              Title
            </label>
            <div className="flex items-center gap-2">
              {hasOverride('coverArt') && (
                <button
                  type="button"
                  onClick={() => onClearField('coverArt')}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.44rem',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#c4a44a',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  ✕ art
                </button>
              )}
              {hasOverride('title') && (
                <button
                  type="button"
                  onClick={() => onClearField('title')}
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
                  ✕ reset
                </button>
              )}
            </div>
          </div>
          <input
            id="prog-title"
            value={effective.title as string}
            onChange={(e) => onTextChange('title', e.target.value)}
            placeholder="Track title"
            className="recessed-input w-full"
            style={{ padding: '5px 8px' }}
          />
        </div>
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
                <label htmlFor={`prog-${field.key}`} className="faceplate-label">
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
                    ✕ reset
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

      {/* Track # / Disc # / Year — compact row */}
      <div className="grid grid-cols-3 gap-2">
        {([
          { key: 'trackNumber' as const, label: 'Track #', placeholder: '1' },
          { key: 'discNumber' as const, label: 'Disc #', placeholder: '1' },
          { key: 'year' as const, label: 'Year', placeholder: '2026' },
        ] as const).map((field) => {
          const value = effective[field.key] as string;
          return (
            <div key={field.key} className="min-w-0">
              <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
                <label htmlFor={`prog-${field.key}`} className="faceplate-label">
                  {field.label}
                </label>
                {hasOverride(field.key) && (
                  <button
                    type="button"
                    onClick={() => onClearField(field.key)}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.44rem',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#c4a44a',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
              <input
                id={`prog-${field.key}`}
                value={value}
                onChange={(e) => onTextChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="recessed-input w-full"
                style={{ padding: '5px 8px' }}
              />
            </div>
          );
        })}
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

// ── Master (session defaults) ─────────────────────────────────────────────────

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
      {/* Cover art + Album inline */}
      <div className="flex items-start gap-3" style={{ marginBottom: '2px' }}>
        <label
          style={{ cursor: 'pointer', position: 'relative', flexShrink: 0, borderRadius: '50%' }}
          title="Click to load default cover"
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            style={{ display: 'none' }}
            onChange={(e) => onDefaultCoverChange(e.target.files?.[0] ?? null)}
          />
          {defaults.coverArt ? (
            <img
              src={defaults.coverArt.previewUrl}
              alt="Default cover"
              className="art-vinyl object-cover"
              style={{ width: '54px', height: '54px' }}
            />
          ) : (
            <div
              className="art-vinyl"
              style={{ width: '54px', height: '54px', background: '#0e0e12' }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 120ms ease',
            }}
            className="cover-hover-overlay"
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.4rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0)',
                transition: 'color 120ms ease',
                fontWeight: 700,
              }}
              className="cover-hover-text"
            >
              Edit
            </span>
          </div>
        </label>
        <div className="min-w-0 flex-1" style={{ paddingTop: '4px' }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
            <label htmlFor="master-album" className="faceplate-label">
              Album
            </label>
          </div>
          <input
            id="master-album"
            value={(defaults.album as string | undefined) ?? ''}
            onChange={(e) =>
              onDefaultTextChange(
                'album',
                e.target.value.trim() === '' ? undefined : e.target.value
              )
            }
            placeholder="Apply to all tracks"
            className="recessed-input w-full"
            style={{ padding: '5px 8px' }}
          />
        </div>
      </div>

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
    </div>
  );
}
