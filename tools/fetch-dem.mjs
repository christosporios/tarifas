// Downloads Terrarium elevation tiles (Mapzen / AWS Open Data, keyless) covering Athens or Drama.
import fs from 'node:fs';
import path from 'node:path';
import { CITY } from '#here';
import * as G from './geo.mjs';

const OUT = path.resolve(CITY.id === 'drama' ? `data/raw/${CITY.files}dem` : 'data/raw/dem');
fs.mkdirSync(OUT, { recursive: true });
if (CITY.id !== 'drama') {
  // The mountains and the coast around the city are fetched by fetch-hills.py.
  await grab(13, { s: 37.9440, w: 23.6810, n: 38.0380, e: 23.7965 });
  await grab(13, { s: 37.8380, w: 23.6030, n: 37.9740, e: 23.7965 }); // the southern suburbs
} else {
  const margin = 1500, { x0, z0, nx, nz } = G.CENTRE;
  await grab(13, {
    s: G.toLat(z0 + (nz - 1) * G.CELL + margin),
    w: G.toLon(x0 - margin),
    n: G.toLat(z0 - margin),
    e: G.toLon(x0 + (nx - 1) * G.CELL + margin),
  });
}

async function grab(Z, BBOX) {
  const tx = (lon) => Math.floor(((lon + 180) / 360) * 2 ** Z);
  const ty = (lat) => {
    const r = (lat * Math.PI) / 180;
    return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** Z);
  };
  for (let x = tx(BBOX.w); x <= tx(BBOX.e); x++) {
    for (let y = ty(BBOX.n); y <= ty(BBOX.s); y++) {
      const f = path.join(OUT, `${Z}_${x}_${y}.png`);
      if (fs.existsSync(f)) continue;
      const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`, {
        headers: { 'User-Agent': 'map-fetch/1.0' },
      });
      if (!res.ok) throw new Error(`DEM tile ${x},${y}: HTTP ${res.status}`);
      fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
      console.log('dem', x, y);
    }
  }
  console.log('dem done', Z);
}
