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
    <section className="section-panel p-6">
      {/* Faceplate header */}
      <div className="mb-5 flex flex-col gap-2 border-b border-[#2a2a2e] pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="faceplate-label">Session defaults</p>
          <h2 className="mt-2 font-['DM_Sans'] text-xl font-bold text-[#e8e4d8]">
            Apply shared album metadata once
          </h2>
        </div>
        <p className="max-w-xs font-['Space_Mono'] text-[0.7rem] leading-5 text-[#5a5850]">
          Defaults only affect tracks without a per-song override.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {textFields.map((field) => (
          <label key={field.key} className="flex flex-col gap-1.5">
            <span className="faceplate-label">{field.label}</span>
            <input
              value={(defaults[field.key] as string | undefined) ?? ''}
              onChange={(event) =>
                onTextChange(field.key, event.target.value.trim() === '' ? undefined : event.target.value)
              }
              placeholder={field.placeholder}
              className="recessed-input w-full px-3 py-2.5"
            />
          </label>
        ))}

        {/* Cover art bay */}
        <div
          className="flex flex-col gap-3 rounded p-4"
          style={{
            background: '#141418',
            border: '1px solid #0e0e12',
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.03)',
          }}
        >
          <p className="faceplate-label">Album cover</p>
          <p className="font-['Space_Mono'] text-[0.65rem] text-[#4a4840]">
            JPG · PNG · WebP · GIF
          </p>
          {defaults.coverArt ? (
            <img
              src={defaults.coverArt.previewUrl}
              alt="Default album cover"
              className="art-vinyl object-cover"
              style={{ width: '88px', height: '88px' }}
            />
          ) : (
            <div
              className="art-vinyl flex items-center justify-center"
              style={{ width: '88px', height: '88px', background: '#0e0e12' }}
            >
              <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.5rem' }}>NO ART</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <label
              className="rubber-pad cursor-pointer bg-[#1a2a1e] px-3 py-1.5 font-['DM_Sans'] text-xs font-semibold text-[#4a8a6a]"
            >
              Load Cover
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
              className="rubber-pad bg-[#2a2a2e] px-3 py-1.5 font-['DM_Sans'] text-xs font-semibold text-[#7a7870]"
            >
              Clear
            </button>
          </div>
          <p className="font-['Space_Mono'] text-[0.6rem] text-[#3a3830] truncate">
            {coverName || '-- no file --'}
          </p>
        </div>
      </div>
    </section>
  );
}
