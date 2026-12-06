import type { CSSProperties } from 'react';

type Props = {
  src: string;
  sheet: readonly [width: number, height: number];
  crop: readonly [x: number, y: number, width: number, height: number];
};

export function SheetSprite({ src, sheet, crop: [x, y, width, height] }: Props) {
  return (
    <span className="sheet-sprite" aria-hidden="true"
      style={{ aspectRatio: width / height, '--sprite-ratio': width / height } as CSSProperties}>
      <img src={src} alt="" draggable={false} width={sheet[0]} height={sheet[1]} style={{
        width: `${sheet[0] / width * 100}%`,
        left: `${-x / width * 100}%`,
        top: `${-y / height * 100}%`,
      }} />
    </span>
  );
}
