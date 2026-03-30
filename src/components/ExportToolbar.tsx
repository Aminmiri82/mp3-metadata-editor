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
    <header className="flex flex-col gap-4 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_18px_70px_rgba(34,27,16,0.08)] backdrop-blur md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--color-clay)]">
          Local-first batch editor
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[color:var(--color-ink)]">
          MP3 Metadata Editor
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {trackCount === 0
            ? 'Drop a batch of MP3s, clean the tags, then export a Safari-safe zip.'
            : `${trackCount} track${trackCount === 1 ? '' : 's'} ready in the current batch.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onClearBatch}
          disabled={trackCount === 0 || isExporting}
          className="rounded-full border border-[color:var(--color-stroke)] px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-[color:var(--color-clay)] hover:text-[color:var(--color-clay)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear Batch
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={trackCount === 0 || isExporting}
          className="rounded-full bg-[color:var(--color-forest)] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#244e3d] disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isExporting ? 'Building Zip…' : 'Export Zip'}
        </button>
      </div>
    </header>
  );
}
