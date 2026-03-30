type ExportToolbarProps = {
  trackCount: number;
  isExporting: boolean;
  onClearBatch: () => void;
  onExport: () => void;
};

export function ExportToolbar({
  trackCount,
  isExporting,
  onClearBatch,
  onExport
}: ExportToolbarProps) {
  return (
    <header className="panel flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
      {/* LCD display block */}
      <div className="lcd-panel flex-1 px-5 py-4 md:max-w-lg">
        <p className="lcd-amber text-[0.6rem] font-bold uppercase tracking-[0.28em]">
          Local-first batch editor
        </p>
        <h1 className="lcd-text mt-2 text-3xl font-bold tracking-tight">
          MP3 Metadata Editor
        </h1>
        <p className="lcd-text mt-2 text-xs opacity-70">
          {trackCount === 0
            ? 'Drop a batch of MP3s, clean the tags, then export a Safari-safe zip.'
            : `${trackCount} track${trackCount === 1 ? '' : 's'} loaded in current batch.`}
        </p>
      </div>

      {/* Action pad cluster */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="led led-dim" />
          <button
            type="button"
            onClick={onClearBatch}
            disabled={trackCount === 0 || isExporting}
            className="rubber-pad bg-[#2e2e34] px-5 py-2.5 text-sm font-semibold text-[#9a9890] hover:text-[#e8e4d8] disabled:opacity-35"
          >
            Clear Batch
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className={`led ${trackCount > 0 && !isExporting ? 'led-green' : 'led-dim'}`} />
          <button
            type="button"
            onClick={onExport}
            disabled={trackCount === 0 || isExporting}
            className="rubber-pad bg-[#1e3828] px-5 py-2.5 text-sm font-bold text-[#4a8a6a] hover:text-[#6ab88a] disabled:opacity-35"
          >
            {isExporting ? 'Building Zip…' : 'Export Zip'}
          </button>
        </div>
      </div>
    </header>
  );
}
