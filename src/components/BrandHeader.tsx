import { memo, type ComponentProps } from 'react';

type BrandHeaderProps = {
  knobAngle: number;
  onKnobMouseDown: ComponentProps<'div'>['onMouseDown'];
};

function BrandHeaderComponent({ knobAngle, onKnobMouseDown }: BrandHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="knob-decor knob-interactive"
        style={{ transform: `rotate(${knobAngle}deg)` }}
        onMouseDown={onKnobMouseDown}
      />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="faceplate-label">Yara&apos;s</p>
          <span className="led led-green led-breathe" style={{ width: '5px', height: '5px' }} />
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '1rem',
            fontWeight: 700,
            color: '#e8e4d8',
            marginTop: '1px',
            lineHeight: 1.2,
          }}
        >
          MP3 Metadata Editor
        </h1>
      </div>
    </div>
  );
}

export const BrandHeader = memo(BrandHeaderComponent);
