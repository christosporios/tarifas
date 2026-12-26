import type { StaticImageData } from 'next/image';
import { christmas } from '@/src/game/season.js';

type Shapes = Record<'wide' | 'tall', StaticImageData>;
/** The street as one will see it, until the city has loaded. feast: the same at Christmas. The page is made at every visit (layout.tsx), so it is the one of today.
    behind: what of it is further away than the post of the road signs, which the menu draws into it (sketch() in src/ui/menu.js). All of them are made by tools/still.mjs. */
export function Still({ street, feast, behind, alt }: { street: Shapes; feast: Shapes; behind: Shapes; alt: string }) {
  const { wide, tall } = christmas(Date.now()) ? feast : street;
  return (
    <div id="still">
      <picture>
        <source media="(orientation: portrait)" srcSet={tall.src} />
        <img src={wide.src} alt={alt} />
      </picture>
      <div className="post" style={{ '--wide': `url(${behind.wide.src})`, '--tall': `url(${behind.tall.src})` } as React.CSSProperties} />
    </div>
  );
}
