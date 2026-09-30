import type { EditableTagFields, TrackOverrides } from '../lib/types';
import { useEasterEggs, warmLedStyle } from '../lib/easterEggs';
import { CoverArtPicker } from './CoverArtPicker';

export type ProgramModeProps = {
  hasTrack: boolean;
  trackTitle: string;
  fileName: string;
  effective: EditableTagFields;
  overrides: TrackOverrides;
  onTextChange: (key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
  onClearField: (key: keyof EditableTagFields) => void;
  onCoverChange: (file: File | null) => void;
  onResetTrack: () => void;
};

const PROGRAM_FIELDS: Array<{
  key: Exclude<keyof EditableTagFields, 'coverArt'>;
  label: string;
  placeholder: string;
  textarea?: boolean;
}> = [
  { key: 'artist', label: 'Artist', placeholder: 'Artist name' },
  { key: 'album', label: 'Album', placeholder: 'Album title' },
  { key: 'albumArtist', label: 'Alb. Artist', placeholder: 'Album artist' },
  { key: 'genre', label: 'Genre', placeholder: 'Genre' },
  { key: 'comment', label: 'Comment', placeholder: 'Notes', textarea: true },
];

export function ProgramMode({
  hasTrack,
  trackTitle: _trackTitle,
  fileName,
  effective,
  overrides,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack,
}: ProgramModeProps) {
  const { fieldLedOverrides } = useEasterEggs();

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

  const getLedProps = (index: number, normalLit: boolean) => {
    const override = fieldLedOverrides?.get(index);
    if (override) {
      return {
        className: 'led',
        style: {
          marginTop: '7px' as const,
          flexShrink: 0 as const,
          ...warmLedStyle(override),
        },
      };
    }
    return {
      className: `led ${normalLit ? 'led-cyan' : 'led-dim'}`,
      style: { marginTop: '7px' as const, flexShrink: 0 as const },
    };
  };

  const hasOverride = (key: keyof EditableTagFields) =>
    Object.prototype.hasOwnProperty.call(overrides, key);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3" style={{ marginBottom: '0px' }}>
        <CoverArtPicker
          alt="Track cover"
          emptyLabel="No Art"
          onFileChange={onCoverChange}
          previewUrl={effective.coverArt?.uiPreviewUrl ?? null}
          title="Click to change cover art"
        />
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
            onChange={(event) => onTextChange('title', event.target.value)}
            placeholder="Track title"
            className="recessed-input w-full"
            style={{ padding: '4px 8px' }}
          />
          {fileName && (
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.42rem',
                letterSpacing: '0.06em',
                color: '#3a3830',
                marginTop: '2px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={fileName}
            >
              {fileName}
            </div>
          )}
        </div>
      </div>

      {PROGRAM_FIELDS.map((field, i) => {
        const value = effective[field.key] as string;
        const lit = value.trim().length > 0;
        const ledIndex = i; // 0=artist, 1=album, 2=albumArtist, 3=genre, 4=comment

        return (
          <div key={field.key} className="flex items-start gap-2">
            <span {...getLedProps(ledIndex, lit)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between" style={{ marginBottom: '1px' }}>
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
                  onChange={(event) => onTextChange(field.key, event.target.value)}
                  placeholder={field.placeholder}
                  rows={1}
                  className="recessed-input w-full"
                  style={{ padding: '4px 8px', resize: 'vertical' }}
                />
              ) : (
                <input
                  id={`prog-${field.key}`}
                  value={value}
                  onChange={(event) => onTextChange(field.key, event.target.value)}
                  placeholder={field.placeholder}
                  className="recessed-input w-full"
                  style={{ padding: '4px 8px' }}
                />
              )}
            </div>
          </div>
        );
      })}

      <div className="grid grid-cols-3 gap-2">
        {([
          { key: 'trackNumber' as const, label: 'Track #', placeholder: '1' },
          { key: 'discNumber' as const, label: 'Disc #', placeholder: '1' },
          { key: 'year' as const, label: 'Year', placeholder: '2026' },
        ] as const).map((field) => {
          const value = effective[field.key] as string;

          return (
            <div key={field.key} className="min-w-0">
              <div className="flex items-center justify-between" style={{ marginBottom: '1px' }}>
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
                onChange={(event) => onTextChange(field.key, event.target.value)}
                placeholder={field.placeholder}
                className="recessed-input w-full"
                style={{ padding: '4px 8px' }}
              />
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onResetTrack}
        className="rubber-pad self-start bg-[#2a1a1a] font-['DM_Sans'] text-xs font-semibold text-[#7a4a3a]"
        style={{ padding: '4px 12px', marginTop: '2px' }}
      >
        Reset Track
      </button>
    </div>
  );
}
