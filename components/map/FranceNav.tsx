'use client';

import { useState } from 'react';
import ServiceToggle from './ServiceToggle';
import { useMapNav, type Service } from './nav';

/** The whole country: each region leads to its page, for the chosen service. */
export default function FranceNav({ service, regions, choose = false }: { service: Service; regions: Array<{ slug: string; name: string }>; /** Toggle in place (pages about both services) instead of changing page. */ choose?: boolean }) {
  const [picked, setPicked] = useState<Service>(service);
  const [over, setOver] = useState<string | null>(null);
  const { go, warm, going } = useMapNav();
  const now = choose ? picked : service;
  const part = (r: { slug: string; name: string }) => {
    const href = `/${now}/${r.slug}`;
    return {
      onClick: (e: React.MouseEvent) => go(e, href),
      onPointerEnter: () => { setOver(r.name); warm(href); },
      onPointerLeave: () => setOver(null),
      going: going === href,
    };
  };
  return (
    <section className="pm pm--france">
      <div className="hm-wrap pm__grid">
        <div className="pm__map pm__country" aria-hidden="true">
          <svg viewBox="0 0 1000 965">
            {regions.map((r) => {
              const { going: g, ...p } = part(r);
              return <use key={r.slug} href={`/cartes/france.svg#${r.slug}`} {...p} className={`${g ? 'is-going' : ''} ${over === r.name ? 'is-over' : ''}`} />;
            })}
          </svg>
        </div>
        <div className="pm__side">
          <ServiceToggle value={now} onChange={(to, e) => { if (choose) setPicked(to); else if (to !== service) go(e, `/${to}`); }} />
          <div className="pm__name" aria-hidden="true"><span data-name={over ?? 'France'} /></div>
          <div className="pm__regions" role="group" aria-label="France">
            {regions.map((r) => {
              const { going: g, ...p } = part(r);
              return <button key={r.slug} type="button" data-name={r.name} aria-label={r.name} {...p} className={`${g ? 'is-going' : ''} ${over === r.name ? 'is-over' : ''}`} />;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
