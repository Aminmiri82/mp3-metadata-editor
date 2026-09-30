import type { BatchDefaults } from '../lib/types';
import { CoverArtPicker } from './CoverArtPicker';

export type MasterModeProps = {
  defaults: BatchDefaults;
  coverName: string;
  onDefaultTextChange: (
    key: Exclude<keyof BatchDefaults, 'coverArt'>,
    value: string | undefined
  ) => void;
  onDefaultCoverChange: (file: File | null) => void;
  onClearDefaultCover: () => void;
};

const MASTER_FIELDS: Array<{
  key: Exclude<keyof BatchDefaults, 'coverArt'>;
  label: string;
  placeholder: string;
}> = [
  { key: 'artist', label: 'Artist', placeholder: 'Apply to all tracks' },
  { key: 'albumArtist', label: 'Alb. Artist', placeholder: 'Compilations' },
  { key: 'year', label: 'Year', placeholder: '2026' },
  { key: 'genre', label: 'Genre', placeholder: 'Ambient, Jazz…' },
];

export function MasterMode({
  defaults,
  coverName: _coverName,
  onDefaultTextChange,
  onDefaultCoverChange,
  onClearDefaultCover: _onClearDefaultCover,
}: MasterModeProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3" style={{ marginBottom: '2px' }}>
        <CoverArtPicker
          alt="Default cover"
          emptyBackground="#0e0e12"
          onFileChange={onDefaultCoverChange}
          previewUrl={defaults.coverArt?.uiPreviewUrl ?? null}
          title="Click to load default cover"
        />
        <div className="min-w-0 flex-1" style={{ paddingTop: '4px' }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '2px' }}>
            <label htmlFor="master-album" className="faceplate-label">
              Album
            </label>
          </div>
          <input
            id="master-album"
            value={(defaults.album as string | undefined) ?? ''}
            onChange={(event) =>
              onDefaultTextChange(
                'album',
                event.target.value.trim() === '' ? undefined : event.target.value
              )
            }
            placeholder="Apply to all tracks"
            className="recessed-input w-full"
            style={{ padding: '5px 8px' }}
          />
        </div>
      </div>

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
                onChange={(event) =>
                  onDefaultTextChange(
                    field.key,
                    event.target.value.trim() === '' ? undefined : event.target.value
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
