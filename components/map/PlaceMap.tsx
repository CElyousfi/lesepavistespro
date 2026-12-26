import { getRegionBySlug, getRegionForDepartment } from '@/lib/locations-complete';
import { REGION_MAPS } from '@/lib/map-data';
import PlaceMapView, { type MapArea, type MapTown } from './PlaceMapView';
import type { Service } from './nav';

const ASPECT = 4 / 3;

/** Bounds → view box with some air, at the map's fixed proportions. */
function view([x0, y0, x1, y1]: number[], pad: number): number[] {
  let w = (x1 - x0) * (1 + pad * 2), h = (y1 - y0) * (1 + pad * 2);
  if (w / h < ASPECT) w = h * ASPECT; else h = w / ASPECT;
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h].map((v) => Math.round(v * 10) / 10);
}

const nameOf = new Map<string, { name: string; slug: string }>();
function department(code: string) {
  if (!nameOf.size) for (const slug of Object.keys(REGION_MAPS)) for (const d of getRegionBySlug(slug)?.departments ?? []) nameOf.set(d.code, { name: d.name, slug: d.slug });
  return nameOf.get(code);
}

/** Town labels that fit without touching each other, biggest towns first. */
function placeTowns(towns: Array<Omit<MapTown, 'side' | 'wide'>>, v: number[]) {
  const taken: Array<{ width: number; boxes: number[][] }> = [];
  const fit = (width: number, char: number, height: number, max: number) => {
    const boxes: number[][] = []; const done = new Map<string, 'r' | 'l'>();
    for (const t of towns) {
      if (done.size >= max) break;
      const x = ((t.x - v[0]) / v[2]) * width, y = ((t.y - v[1]) / v[3]) * (width / ASPECT), w = t.name.length * char + 28;
      const sides = (['r', 'l'] as const).filter((s) => (s === 'r' ? x + w < width - 6 : x - w > 6));
      const free = (b: number[]) => !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      const side = sides.find((s) => free(s === 'r' ? [x - 8, y - height, x + w, y + height] : [x - w, y - height, x + 8, y + height])) ?? (t.here ? (sides[0] ?? 'r') : undefined);
      if (!side) continue;
      boxes.push(side === 'r' ? [x - 8, y - height, x + w, y + height] : [x - w, y - height, x + 8, y + height]);
      done.set(t.slug, side);
    }
    taken.push({ width, boxes });
    return done;
  };
  const wide = fit(620, 8.4, 16, 24), small = fit(350, 7.6, 16, 9);
  return {
    towns: towns.filter((t) => wide.has(t.slug)).map((t) => ({ ...t, side: wide.get(t.slug)!, wide: small.get(t.slug) !== wide.get(t.slug) })),
    /** Would a department number sit under a town label? */
    covered: ([px, py]: number[]) => taken.some(({ width, boxes }) => {
      const x = ((px - v[0]) / v[2]) * width, y = ((py - v[1]) / v[3]) * (width / ASPECT);
      return boxes.some((o) => x + 18 > o[0] && x - 18 < o[2] && y + 14 > o[1] && y - 14 < o[3]);
    }),
  };
}

/** « You are here »: the region, department or town of the page, on a map that leads to the others. */
export default function PlaceMap({ service, region: regionSlug, dept: deptSlug, city: citySlug }: { service: Service; region?: string; dept?: string; city?: string }) {
  const region = regionSlug ? getRegionBySlug(regionSlug) : deptSlug ? getRegionForDepartment(deptSlug) : undefined;
  const map = region && REGION_MAPS[region.slug];
  if (!region || !map) return null;

  const dept = deptSlug ? region.departments.find((d) => d.slug === deptSlug) : undefined;
  const city = citySlug ? dept?.cities.find((c) => c.slug === citySlug) : undefined;
  const regionView = view(map.box, 0.06);
  const v = dept ? view(map.own[dept.code].b, 0.1) : regionView;
  const inView = ([x, y]: number[]) => x > v[0] + v[2] * 0.04 && x < v[0] + v[2] * 0.96 && y > v[1] + v[3] * 0.05 && y < v[1] + v[3] * 0.95;
  const touches = (b: number[]) => b[0] < v[0] + v[2] && b[2] > v[0] && b[1] < v[1] + v[3] && b[3] > v[1];

  let areas: MapArea[] = [...Object.entries(map.own), ...Object.entries(map.near)]
    .filter(([, a]) => dept ? true : touches(a.b))
    .flatMap(([code, a]) => {
      const d = department(code);
      if (!d) return [];
      return [{ code, slug: d.slug, name: d.name, own: code in map.own, here: code === dept?.code, label: code !== dept?.code && inView(a.c) ? a.c : null }];
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  let towns: MapTown[] = [];
  if (dept) {
    const [lat0, west, north] = map.frame;
    const k = Math.cos((lat0 * Math.PI) / 180) * 1000;
    const all = dept.cities
      .filter((c) => c.lat && c.lng)
      .map((c) => ({ name: c.name, slug: c.slug, x: Math.round((c.lng! - west) * k * 10) / 10, y: Math.round((north - c.lat!) * 10000) / 10, here: c === city, pop: c.population ?? 0 }))
      .filter((c) => c.here || inView([c.x, c.y]))
      .sort((a, b) => Number(b.here) - Number(a.here) || b.pop - a.pop)
      .slice(0, 60)
      .map(({ name, slug, x, y, here }) => ({ name: dept.code === '75' ? name.replace('Paris ', '') : name, slug, x, y, here }));
    const placed = placeTowns(all, v);
    towns = placed.towns;
    areas = areas.map((a) => (a.label && placed.covered(a.label) ? { ...a, label: null } : a));
  }

  return (
    <PlaceMapView
      service={service}
      path={`/${dept?.slug ?? region.slug}${city ? `/${city.slug}` : ''}`}
      region={{ slug: region.slug, name: region.name }}
      title={city?.name ?? dept?.name ?? region.name}
      deptSlug={dept?.slug}
      isTown={!!city}
      view={v}
      from={dept ? regionView : view(map.box, 0.5)}
      areas={areas}
      towns={towns}
    />
  );
}
