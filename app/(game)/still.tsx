import type { StaticImageData } from 'next/image';
import { christmas } from '@/src/game/season.js';

type Shapes = Record<'wide' | 'tall', StaticImageData>;
/** The street as one will see it, until the city has loaded. feast: the same at Christmas. The page is made at every visit (layout.tsx), so it is the one of today. */
export function Still({ street, feast, alt }: { street: Shapes; feast: Shapes; alt: string }) {
  const { wide, tall } = christmas(Date.now()) ? feast : street;
  return (
    <picture id="still">
      <source media="(orientation: portrait)" srcSet={tall.src} />
      <img src={wide.src} alt={alt} />
    </picture>
  );
}
