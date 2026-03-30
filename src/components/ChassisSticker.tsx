import type { CSSProperties } from 'react';

type ChassisStickerProps = {
  text: string;
  style?: CSSProperties;
  variant?: 'default' | 'heart';
};

export function ChassisSticker({
  text,
  style,
  variant = 'default',
}: ChassisStickerProps) {
  return (
    <div
      className={`chassis-sticker ${variant === 'heart' ? 'chassis-sticker-heart' : ''}`}
      style={style}
    >
      {text}
    </div>
  );
}
