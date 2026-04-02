import type { CSSProperties } from 'react';
import { useEasterEggs } from '../lib/easterEggs';
import { sfxClick } from '../lib/useSfx';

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
  const { reportStickerClick } = useEasterEggs();

  const handleClick = () => {
    sfxClick();
    reportStickerClick();
  };

  return (
    <div
      className={`chassis-sticker ${variant === 'heart' ? 'chassis-sticker-heart' : ''}`}
      style={style}
      onClick={handleClick}
    >
      {text}
    </div>
  );
}
