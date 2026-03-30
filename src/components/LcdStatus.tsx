type LcdStatusProps = {
  isParsing: boolean;
  trackCount: number;
};

export function LcdStatus({ isParsing, trackCount }: LcdStatusProps) {
  return (
    <div className="lcd-panel" style={{ padding: '6px 12px' }}>
      <p className="lcd-text" style={{ fontSize: '0.96rem', lineHeight: 1.35 }}>
        {isParsing
          ? 'Reading files…'
          : trackCount === 0
            ? 'Drop MP3s onto the pads → tap to edit.'
            : `${trackCount} track${trackCount === 1 ? '' : 's'} loaded · tap a pad to program.`}
      </p>
    </div>
  );
}
