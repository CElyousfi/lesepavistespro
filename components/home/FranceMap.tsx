'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CoverageRegion } from '../Coverage';

/** The regions list and the outline of France light each other up. */
export default function FranceMap({ regions }: { regions: CoverageRegion[] }) {
  const [over, setOver] = useState<string | null>(null);
  const router = useRouter();
  return (
    <>
      <div className="fr__map" aria-hidden="true">
        <svg viewBox="0 0 1000 965">
          {regions.map((r) => (
            <use
              key={r.slug}
              href={`/cartes/france.svg#${r.slug}`}
              className={`${r.slug === 'ile-de-france' ? 'is-base' : ''} ${over === r.slug ? 'is-over' : ''}`}
              onPointerEnter={() => setOver(r.slug)}
              onPointerLeave={() => setOver(null)}
              onClick={() => router.push(`/epaviste/${r.slug}`)}
            />
          ))}
        </svg>
      </div>
      <ul className="fr__list">
        {regions.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/epaviste/${r.slug}`}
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
    </>
  );
}
