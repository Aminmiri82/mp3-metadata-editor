import type { EditableTagFields, TrackOverrides } from '../lib/types';

type TrackEditorProps = {
  effective: EditableTagFields;
  overrides: TrackOverrides;
  onTextChange: (key: Exclude<keyof EditableTagFields, 'coverArt'>, value: string) => void;
  onClearField: (key: keyof EditableTagFields) => void;
  onCoverChange: (file: File | null) => void;
  onResetTrack: () => void;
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
  { key: 'trackNumber', label: 'Track Number', placeholder: '1', type: 'number' },
  { key: 'discNumber', label: 'Disc Number', placeholder: '1', type: 'number' },
  { key: 'year', label: 'Year', placeholder: '2026', type: 'number' },
  { key: 'genre', label: 'Genre', placeholder: 'Genre' },
  { key: 'comment', label: 'Comment', placeholder: 'Notes for this track', type: 'textarea' }
];

function hasOverride(overrides: TrackOverrides, key: keyof EditableTagFields) {
  return Object.prototype.hasOwnProperty.call(overrides, key);
}

export function TrackEditor({
  effective,
  overrides,
  onTextChange,
  onClearField,
  onCoverChange,
  onResetTrack
}: TrackEditorProps) {
  return (
    <div className="mt-5 rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white/80 p-5">
      <div className="grid gap-4 md:grid-cols-2">
        {FIELD_CONFIG.map((field) => (
          <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor={`track-field-${field.key}`} className="text-sm font-medium text-slate-700">
                {field.label}
              </label>
              {hasOverride(overrides, field.key) ? (
                <button
                  type="button"
                  onClick={() => onClearField(field.key)}
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--color-clay)]"
                >
                  Clear Override
                </button>
              ) : (
                <span className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  Using merged value
                </span>
              )}
            </div>

            {field.type === 'textarea' ? (
              <textarea
                id={`track-field-${field.key}`}
                value={effective[field.key]}
                onChange={(event) => onTextChange(field.key, event.target.value)}
                placeholder={field.placeholder}
                rows={4}
                className="w-full rounded-2xl border border-[color:var(--color-stroke)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-clay)] focus:ring-2 focus:ring-[rgba(201,108,59,0.18)]"
              />
            ) : (
              <input
                id={`track-field-${field.key}`}
                inputMode={field.type === 'number' ? 'numeric' : undefined}
                value={effective[field.key]}
                onChange={(event) => onTextChange(field.key, event.target.value)}
                placeholder={field.placeholder}
                className="w-full rounded-2xl border border-[color:var(--color-stroke)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-clay)] focus:ring-2 focus:ring-[rgba(201,108,59,0.18)]"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-[1.5rem] border border-dashed border-[color:var(--color-stroke)] bg-[color:var(--color-paper)] p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            {effective.coverArt ? (
              <img
                src={effective.coverArt.previewUrl}
                alt="Track cover"
                className="h-24 w-24 rounded-2xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[color:var(--color-sand)] text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                No cover
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-slate-700">Track cover art</p>
              <p className="mt-1 text-xs text-slate-500">
                Replace the cover for this track only, or clear the override to inherit the batch default.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-full bg-[color:var(--color-ink)] px-4 py-2 text-sm font-semibold text-white">
              Replace Cover
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(event) => onCoverChange(event.target.files?.[0] ?? null)}
              />
            </label>
            {hasOverride(overrides, 'coverArt') && (
              <button
                type="button"
                onClick={() => onClearField('coverArt')}
                className="rounded-full border border-[color:var(--color-stroke)] px-4 py-2 text-sm font-medium text-slate-700"
              >
                Clear Override
              </button>
            )}
            <button
              type="button"
              onClick={onResetTrack}
              className="rounded-full border border-[color:var(--color-stroke)] px-4 py-2 text-sm font-medium text-slate-700"
            >
              Reset Track
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
