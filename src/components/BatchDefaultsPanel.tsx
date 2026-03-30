import type { BatchDefaults } from '../lib/types';

type BatchDefaultsPanelProps = {
  defaults: BatchDefaults;
  coverName: string;
  onTextChange: (
    key: Exclude<keyof BatchDefaults, 'coverArt'>,
    value: string | undefined
  ) => void;
  onCoverChange: (file: File | null) => void;
  onClearCover: () => void;
};

const textFields: Array<{
  key: Exclude<keyof BatchDefaults, 'coverArt'>;
  label: string;
  placeholder: string;
}> = [
  { key: 'album', label: 'Album', placeholder: 'Apply album to untouched tracks' },
  { key: 'artist', label: 'Artist', placeholder: 'Apply artist to untouched tracks' },
  { key: 'albumArtist', label: 'Album Artist', placeholder: 'Useful for compilations' },
  { key: 'year', label: 'Year', placeholder: '2026' },
  { key: 'genre', label: 'Genre', placeholder: 'Ambient, Jazz, Soundtrack…' }
];

export function BatchDefaultsPanel({
  defaults,
  coverName,
  onTextChange,
  onCoverChange,
  onClearCover
}: BatchDefaultsPanelProps) {
  return (
    <section className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-[color:var(--color-paper)]/85 p-6 shadow-[0_14px_55px_rgba(58,44,28,0.06)]">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--color-clay)]">
            Session defaults
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[color:var(--color-ink)]">
            Apply shared album metadata once
          </h2>
        </div>
        <p className="max-w-xl text-sm text-slate-600">
          Defaults only affect tracks that do not have a per-song override for that field.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {textFields.map((field) => (
          <label key={field.key} className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">{field.label}</span>
            <input
              value={(defaults[field.key] as string | undefined) ?? ''}
              onChange={(event) =>
                onTextChange(field.key, event.target.value.trim() === '' ? undefined : event.target.value)
              }
              placeholder={field.placeholder}
              className="rounded-2xl border border-[color:var(--color-stroke)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[color:var(--color-clay)] focus:ring-2 focus:ring-[rgba(201,108,59,0.18)]"
            />
          </label>
        ))}

        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-dashed border-[color:var(--color-stroke)] bg-white/75 p-4">
          <div>
            <p className="text-sm font-medium text-slate-700">Album cover</p>
            <p className="mt-1 text-xs text-slate-500">
              JPG, PNG, WebP, or GIF. Applies to tracks without a custom cover.
            </p>
          </div>
          {defaults.coverArt ? (
            <img
              src={defaults.coverArt.previewUrl}
              alt="Default album cover"
              className="h-28 w-28 rounded-2xl object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-[color:var(--color-sand)] text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              No cover
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer rounded-full bg-[color:var(--color-clay)] px-4 py-2 text-sm font-medium text-white">
              Choose Cover
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(event) => onCoverChange(event.target.files?.[0] ?? null)}
              />
            </label>
            <button
              type="button"
              onClick={onClearCover}
              className="rounded-full border border-[color:var(--color-stroke)] px-4 py-2 text-sm font-medium text-slate-700"
            >
              Clear Cover
            </button>
          </div>
          <p className="text-xs text-slate-500">{coverName || 'No default cover selected.'}</p>
        </div>
      </div>
    </section>
  );
}
