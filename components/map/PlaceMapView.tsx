'use client';

import { useEffect, useRef, useState } from 'react';
import ServiceToggle from './ServiceToggle';
import { METRO_REGIONS } from './regions';
import { useMapNav, type Service } from './nav';

export interface MapArea { code: string; slug: string; name: string; own: boolean; here: boolean; label: number[] | null }
export interface MapTown { name: string; slug: string; x: number; y: number; here: boolean; side: 'r' | 'l'; wide: boolean }

interface Props {
  service: Service;
  /** Page path without the service. */
  path: string;
  region: { slug: string; name: string };
  title: string;
  deptSlug?: string;
  isTown: boolean;
  view: number[];
  from: number[];
  areas: MapArea[];
  towns: MapTown[];
}

export default function PlaceMapView({ service, path, region, title, deptSlug, isTown, view: v, from, areas, towns }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [phase, setPhase] = useState<'rest' | 'wait' | 'go'>('rest');
  const [over, setOver] = useState<string | null>(null);
  const { go, warm, going } = useMapNav();

  // Outlines load when the map comes close; the zoom plays once, when it is seen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const close = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); if (!still && el.getBoundingClientRect().top > window.innerHeight * 0.75) setPhase('wait'); close.disconnect(); } }, { rootMargin: '900px 0px' });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPhase((p) => (p === 'wait' ? 'go' : p)); seen.disconnect(); } }, { threshold: 0.3 });
    close.observe(el); seen.observe(el);
    return () => { close.disconnect(); seen.disconnect(); };
  }, []);

  const at = (x: number, y: number) => ({ left: `${((x - v[0]) / v[2]) * 100}%`, top: `${((y - v[1]) / v[3]) * 100}%` });
  const s = v[2] / from[2];
  const start = { '--from': `matrix(${s},0,0,${s},${v[0] - from[0] * s},${v[1] - from[1] * s})` } as React.CSSProperties;
  const part = (href: string, name: string) => ({
    className: going === href ? 'is-going' : undefined,
    onClick: (e: React.MouseEvent) => go(e, href),
    onPointerEnter: () => { setOver(name); warm(href); },
    onPointerLeave: () => setOver(null),
  });
  const own = areas.filter((a) => a.own);

  return (
    <section className="pm">
      <div className="hm-wrap pm__grid">
        <div ref={box} className={`pm__map is-${phase}`} aria-hidden="true">
          <svg viewBox={v.join(' ')}>
            {near && (
              <g className="pm__land" style={start}>
                {[...areas.filter((a) => !a.own), ...own.filter((a) => !a.here), ...own.filter((a) => a.here)].map((a) => {
                  const stay = a.here && !isTown;
                  const p = stay ? { className: undefined } : part(`/${service}/${a.slug}`, a.name);
                  return <use key={a.code} href={`/cartes/${region.slug}-departements.svg#d${a.code}`} {...p} className={`${a.own ? 'is-own' : ''} ${a.here ? 'is-here' : ''} ${stay ? 'is-still' : ''} ${p.className ?? ''}`} />;
                })}
              </g>
            )}
          </svg>
          {areas.map((a) => a.label && <i key={a.code} className={a.own ? 'is-own' : ''} data-code={a.code} style={at(a.label[0], a.label[1])} />)}
          {towns.map((t) => (
            <b
              key={t.slug}
              data-name={t.name}
              style={at(t.x, t.y)}
              {...(t.here ? {} : part(`/${service}/${deptSlug}/${t.slug}`, t.name))}
              className={`pm__town is-${t.side} ${t.here ? 'is-here' : ''} ${t.wide ? 'is-wide' : ''} ${going === `/${service}/${deptSlug}/${t.slug}` ? 'is-going' : ''}`}
            />
          ))}
        </div>

        <div className="pm__side">
          <ServiceToggle value={service} onChange={(to, e) => { if (to !== service) go(e, `/${to}${path}`); }} />
          <div className="pm__name" aria-hidden="true">
            <span data-name={over ?? title} />
          </div>
          {own.length > 1 && (
            <div className="idf__plates" role="group" aria-label={region.name}>
              {own.map((a) => (
                <button key={a.code} type="button" data-code={a.code} aria-label={`${a.name} (${a.code})`} aria-current={a.here ? 'location' : undefined} aria-pressed={a.here} {...part(`/${service}/${a.slug}`, a.name)} />
              ))}
            </div>
          )}
          <div className="pm__france" aria-hidden="true">
            <svg viewBox="0 0 1000 965">
              {near && METRO_REGIONS.map(({ slug, name }) => (
                <use key={slug} href={`/cartes/france.svg#${slug}`} {...part(`/${service}/${slug}`, name)} className={`${slug === region.slug ? 'is-here' : ''} ${going === `/${service}/${slug}` ? 'is-going' : ''}`} />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
