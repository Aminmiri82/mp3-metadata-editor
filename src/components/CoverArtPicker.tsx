type CoverArtPickerProps = {
  alt: string;
  emptyBackground?: string;
  emptyLabel?: string;
  onFileChange: (file: File | null) => void;
  previewUrl?: string | null;
  size?: number;
  title?: string;
};

export function CoverArtPicker({
  alt,
  emptyBackground = '#141418',
  emptyLabel,
  onFileChange,
  previewUrl,
  size = 54,
  title,
}: CoverArtPickerProps) {
  return (
    <label
      style={{ cursor: 'pointer', position: 'relative', flexShrink: 0, borderRadius: '50%' }}
      title={title}
    >
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        style={{ display: 'none' }}
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      {previewUrl ? (
        <img
          src={previewUrl}
          alt={alt}
          decoding="async"
          className="art-vinyl object-cover"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      ) : (
        <div
          className="art-vinyl flex items-center justify-center"
          style={{ width: `${size}px`, height: `${size}px`, background: emptyBackground }}
        >
          {emptyLabel ? (
            <span className="faceplate-label" style={{ color: '#3a3830', fontSize: '0.36rem' }}>
              {emptyLabel}
            </span>
          ) : null}
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 120ms ease',
        }}
        className="cover-hover-overlay"
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.4rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0)',
            transition: 'color 120ms ease',
            fontWeight: 700,
          }}
          className="cover-hover-text"
        >
          Edit
        </span>
      </div>
    </label>
  );
}
