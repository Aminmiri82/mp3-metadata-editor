import { memo } from 'react';
import { sfxClick } from '../lib/useSfx';

const FEATURE_BTNS = ['Full Level', '16 Levels', 'Note Repeat'] as const;

type ActionButtonsProps = {
  hasTrack: boolean;
  isExporting: boolean;
  onClear: () => void;
  onExport: () => void;
};

function ActionButtonsComponent({
  hasTrack,
  isExporting,
  onClear,
  onExport,
}: ActionButtonsProps) {
  return (
    <div className="flex items-center gap-2 mt-auto">
      <button
        type="button"
        onClick={() => {
          sfxClick();
          onClear();
        }}
        disabled={!hasTrack || isExporting}
        className="rubber-pad flex items-center gap-2 bg-[#2e2e34] font-semibold text-[#9a9890] hover:text-ink disabled:opacity-35"
        style={{ padding: '6px 12px', fontSize: '0.68rem' }}
      >
        <span className={`led ${hasTrack && !isExporting ? 'led-red' : 'led-dim'}`} />
        Clear Batch
      </button>
      <button
        type="button"
        onClick={() => {
          sfxClick();
          onExport();
        }}
        disabled={!hasTrack || isExporting}
        className="rubber-pad flex items-center gap-2 bg-[#1e3828] font-bold text-forest hover:text-[#6ab88a] disabled:opacity-35"
        style={{ padding: '6px 12px', fontSize: '0.68rem' }}
      >
        <span className={`led ${hasTrack && !isExporting ? 'led-green' : 'led-dim'}`} />
        {isExporting ? 'Building Zip…' : 'Export Zip'}
      </button>

      <div className="flex items-center gap-1 ml-auto">
        {FEATURE_BTNS.map((label) => (
          <button
            key={label}
            type="button"
            className="decor-labeled-btn"
            onMouseDown={sfxClick}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export const ActionButtons = memo(ActionButtonsComponent);
