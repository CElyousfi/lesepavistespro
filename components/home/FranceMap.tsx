'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CoverageRegion } from '../Coverage';
import ServiceToggle from '../map/ServiceToggle';
import { useMapNav, type Service } from '../map/nav';

/** The regions list and the outline of France light each other up. */
export default function FranceMap({ regions }: { regions: CoverageRegion[] }) {
  const [over, setOver] = useState<string | null>(null);
  const [service, setService] = useState<Service>('epaviste');
  const { go, warm, going } = useMapNav();
  return (
    <>
      <div className="fr__map" aria-hidden="true">
        <svg viewBox="0 0 1000 965">
          {regions.map((r) => (
            <use
              key={r.slug}
              href={`/cartes/france.svg#${r.slug}`}
              className={`${r.slug === 'ile-de-france' ? 'is-base' : ''} ${over === r.slug || going === `/${service}/${r.slug}` ? 'is-over' : ''}`}
              onPointerEnter={() => { setOver(r.slug); warm(`/${service}/${r.slug}`); }}
              onPointerLeave={() => setOver(null)}
              onClick={(e) => go(e, `/${service}/${r.slug}`)}
            />
          ))}
        </svg>
      </div>
      <div>
      <ServiceToggle value={service} onChange={setService} />
      <ul className="fr__list">
        {regions.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/${service}/${r.slug}`}
              className={over === r.slug ? 'is-over' : ''}
              onPointerEnter={() => setOver(r.slug)}
              onPointerLeave={() => setOver(null)}
              onFocus={() => setOver(r.slug)}
              onBlur={() => setOver(null)}
            >
              <h3>{r.name}</h3>
              <p>{r.deptCount} dép. &middot; {r.cityCount} communes</p>
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </>
  );
}
