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
  { key: 'title',       label: 'Title',       placeholder: 'Track title' },
  { key: 'artist',      label: 'Artist',      placeholder: 'Artist name' },
  { key: 'album',       label: 'Album',       placeholder: 'Album title' },
  { key: 'albumArtist', label: 'Alb. Artist', placeholder: 'Album artist' },
  { key: 'trackNumber', label: 'Track #',     placeholder: '1' },
  { key: 'discNumber',  label: 'Disc #',      placeholder: '1' },
  { key: 'year',        label: 'Year',        placeholder: '2026' },
  { key: 'genre',       label: 'Genre',       placeholder: 'Genre' },
  { key: 'comment',     label: 'Comment',     placeholder: 'Notes', textarea: true },
];

const MASTER_FIELDS: Array<{
  key: Exclude<keyof BatchDefaults, 'coverArt'>;
  label: string;
  placeholder: string;
}> = [
  { key: 'album',       label: 'Album',       placeholder: 'Apply to all tracks' },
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
      {/* Cover art — top of panel, full-width clickable */}
      <div className="flex flex-col gap-1" style={{ marginBottom: '6px' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`led ${effective.coverArt ? 'led-cyan' : 'led-dim'}`} />
            <p className="faceplate-label">Cover Art</p>
          </div>
          {hasOverride('coverArt') && (
            <button
              type="button"
              onClick={() => onClearField('coverArt')}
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
        <label
          style={{
            display: 'block',
            cursor: 'pointer',
            position: 'relative',
            borderRadius: '4px',
            overflow: 'hidden',
          }}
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
              style={{
                width: '100%',
                height: '110px',
                objectFit: 'cover',
                display: 'block',
                borderRadius: '4px',
                border: '1px solid #2a2a2e',
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '110px',
                background: '#141418',
                borderRadius: '4px',
                border: '1px dashed #2a2a2e',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span style={{ fontSize: '1.2rem', opacity: 0.3 }}>🖼</span>
              <span className="faceplate-label" style={{ color: '#3a3830' }}>
                Click to load art
              </span>
            </div>
          )}
          {/* Hover overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 120ms ease',
              borderRadius: '4px',
            }}
            className="cover-hover-overlay"
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.55rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0)',
                transition: 'color 120ms ease',
                fontWeight: 700,
              }}
              className="cover-hover-text"
            >
              Change
            </span>
          </div>
        </label>
      </div>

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
          <p className="faceplate-label" style={{ marginBottom: '4px' }}>
            Default Cover
          </p>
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
                <span
                  className="faceplate-label"
                  style={{ color: '#3a3830', fontSize: '0.4rem' }}
                >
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
