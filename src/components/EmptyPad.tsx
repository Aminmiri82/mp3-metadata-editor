type EmptyPadProps = {
  disabled: boolean;
  number: number;
  onOpen: () => void;
};

export function EmptyPad({ disabled, number, onOpen }: EmptyPadProps) {
  return (
    <button
      type="button"
      className="mpc-pad mpc-pad-empty"
      onClick={onOpen}
      disabled={disabled}
      aria-label={`Load tracks into pad ${number}`}
    >
      <span className="pad-number">{String(number).padStart(2, '0')}</span>
      <div
        style={{
          width: '36%',
          aspectRatio: '1',
          borderRadius: '50%',
          background: '#141416',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.7)',
        }}
      />
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.46rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#2a2a2e',
        }}
      >
        — empty —
      </span>
    </button>
  );
}
