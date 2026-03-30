import type { EditableTagFields, TrackOverrides } from '../lib/types';

type TrackEditorProps = {
  trackTitle: string;
  effective: EditableTagFields;
  overrides: TrackOverrides;
  onTextChange: (key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
  onClearField: (key: keyof EditableTagFields) => void;
  onCoverChange: (file: File | null) => void;
  onResetTrack: () => void;
  onClose: () => void;
};

const FIELD_CONFIG: Array<{
  key: Exclude<keyof EditableTagFields, 'coverArt'>;
  label: string;
  placeholder: string;
  type?: 'text' | 'textarea' | 'number';
}> = [
  { key: 'title', label: 'Title', placeholder: 'Track title' },
  { key: 'artist', label: 'Artist', placeholder: 'Artist name' },
  { key: 'album', label: 'Album', placeholder: 'Album title' },
  { key: 'albumArtist', label: 'Album Artist', placeholder: 'Album artist' },
  { key: 'trackNumber', label: 'Track #', placeholder: '1', type: 'number' },
  { key: 'discNumber', label: 'Disc #', placeholder: '1', type: 'number' },
  { key: 'year', label: 'Year', placeholder: '2026', type: 'number' },
  { key: 'genre', label: 'Genre', placeholder: 'Genre' },
  { key: 'comment', label: 'Comment', placeholder: 'Notes for this track', type: 'textarea' }
];

function hasOverride(overrides: TrackOverrides, key: keyof EditableTagFields) {
  return Object.prototype.hasOwnProperty.call(overrides, key);
}

export function TrackEditor({
  trackTitle,
  effective,
  overrides,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack,
  onClose,
}: TrackEditorProps) {
  return (
    <div className="editor-panel p-5">
      {/* Panel header */}
      <div className="mb-4 flex items-center justify-between border-b border-[#2a2a2e] pb-3">
        <div className="flex items-center gap-3">
          <span className="led led-green" />
          <div>
            <p className="faceplate-label" style={{ color: '#c4a44a' }}>Now editing</p>
            <p
              className="mt-0.5 font-['DM_Sans'] text-base font-bold text-[#e8e4d8]"
              style={{ textShadow: '0 0 8px rgba(196,164,74,0.2)' }}
            >
              {trackTitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rubber-pad bg-[#2a2a2e] px-3 py-1.5 font-['DM_Sans'] text-xs font-bold text-[#7a7870]"
        >
          ✕ Close
        </button>
      </div>

      {/* Fields grid */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {FIELD_CONFIG.map((field) => (
          <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2 xl:col-span-3' : ''}>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor={`track-field-${field.key}`} className="faceplate-label">
                {field.label}
              </label>
              {hasOverride(overrides, field.key) ? (
                <button
                  type="button"
                  onClick={() => onClearField(field.key)}
                  className="font-['Space_Mono'] text-[0.55rem] font-bold uppercase tracking-wider text-[#c4a44a] hover:text-[#e8c46a]"
                >
                  ✕ clear
                </button>
              ) : (
                <span className="font-['Space_Mono'] text-[0.55rem] uppercase tracking-wider text-[#3a3830]">
                  merged
                </span>
              )}
            </div>
            {field.type === 'textarea' ? (
              <textarea
                id={`track-field-${field.key}`}
                value={effective[field.key]}
                onChange={(e) => onTextChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                rows={3}
                className="recessed-input w-full px-3 py-2"
                style={{ resize: 'vertical' }}
              />
            ) : (
              <input
                id={`track-field-${field.key}`}
                inputMode={field.type === 'number' ? 'numeric' : undefined}
                value={effective[field.key]}
                onChange={(e) => onTextChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="recessed-input w-full px-3 py-2"
              />
            )}
          </div>
        ))}
      </div>

      {/* Cover art bay */}
      <div
        className="mt-4 rounded p-4"
        style={{
          background: '#0e0e12',
          border: '1px dashed #2a2a2e',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.7)',
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            {effective.coverArt ? (
              <img
                src={effective.coverArt.previewUrl}
                alt="Track cover"
                className="art-vinyl object-cover flex-shrink-0"
                style={{ width: '72px', height: '72px' }}
              />
            ) : (
              <div
                className="art-vinyl flex-shrink-0 flex items-center justify-center"
                style={{ width: '72px', height: '72px', background: '#141418' }}
              >
                <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.5rem' }}>NO ART</span>
              </div>
            )}
            <div>
              <p className="faceplate-label" style={{ color: '#7ab8d4' }}>Cover art</p>
              <p className="mt-1 font-['Space_Mono'] text-[0.62rem] text-[#4a4840]">
                Override per-track or inherit batch default.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="rubber-pad cursor-pointer bg-[#1a1e2e] px-3 py-1.5 font-['DM_Sans'] text-xs font-bold text-[#7ab8d4]">
              Load Cover
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => onCoverChange(e.target.files?.[0] ?? null)}
              />
            </label>
            {hasOverride(overrides, 'coverArt') && (
              <button
                type="button"
                onClick={() => onClearField('coverArt')}
                className="rubber-pad bg-[#2a2a2e] px-3 py-1.5 font-['DM_Sans'] text-xs font-semibold text-[#7a7870]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onResetTrack}
              className="rubber-pad bg-[#2a1a1a] px-3 py-1.5 font-['DM_Sans'] text-xs font-semibold text-[#7a4a3a]"
            >
              Reset Track
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
