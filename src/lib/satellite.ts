import overview from '../assets/maps/blue-marble.jpeg';
import { WORLD_H, WORLD_W } from './geo';
import type { ViewBox } from './mapLabels';

const BLUE_MARBLE =
  'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8';

// NASA uses a square Web Mercator world. The existing projection crops both poles.
const TOP = (WORLD_H - WORLD_W) / 2;

export function satelliteTiles(view: ViewBox, pxWidth: number) {
  const desired = Math.log2((WORLD_W * pxWidth) / (view.width * 256));
  const level = Math.min(8, Math.round(desired));
  // The bundled overview is 1536 px wide. Only request tiles that add detail.
  if (level <= 2) return [];
  const count = 2 ** level;
  const size = WORLD_W / count;
  const left = Math.max(0, Math.floor(view.x0 / size));
  const right = Math.min(count - 1, Math.ceil((view.x0 + view.width) / size) - 1);
  const top = Math.max(0, Math.floor((view.y0 - TOP) / size));
  const bottom = Math.min(count - 1, Math.ceil((view.y0 + view.height - TOP) / size) - 1);
  const tiles = [];
  for (let row = top; row <= bottom; row++) {
    for (let column = left; column <= right; column++) {
      tiles.push({
        href: `${BLUE_MARBLE}/${level}/${row}/${column}.jpeg`,
        x: column * size,
        y: TOP + row * size,
        size,
      });
    }
  }
  return tiles;
}

export const satelliteOverview = {
  href: overview,
  x: 0,
  y: TOP,
  size: WORLD_W,
};
