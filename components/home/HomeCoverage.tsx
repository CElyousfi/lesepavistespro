import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import type { CoverageCity, CoverageRegion } from '../Coverage';

export default function HomeCoverage({ regions, topCities }: { regions: CoverageRegion[]; topCities: CoverageCity[] }) {
  return (
    <section id="couverture" className="hm-cover">
      <div className="hm-wrap hm-cover__grid">
        <div className="hm-cover__side">
          <span className="hm-kicker">Couverture nationale</span>
          <h2 className="hm-h2">Nous intervenons aussi partout en France</h2>
          <p className="hm-lead">
            Notre base est en Île-de-France, mais l&apos;enlèvement d&apos;épave et le rachat de voiture sont
            organisés dans les 18 régions et 101 départements, soit plus de 34&nbsp;900 communes.
          </p>
          <div className="hm-cover__base">
            <span>Notre base&nbsp;:</span>{' '}
            <Link href="/epaviste/ile-de-france">Île-de-France</Link>{' '}
            <span>·</span>{' '}
            <Link href="/zones">Toutes les zones</Link>
          </div>
        </div>
        <ul className="hm-regions">
          {regions.map((r) => (
            <li key={r.slug}>
              <Link href={`/epaviste/${r.slug}`}>
                <h3>{r.name}</h3>
                <p>{r.deptCount} dép. &middot; {r.cityCount} communes</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="hm-wrap hm-towns">
        <h3 className="hm-h3">Principales villes desservies hors Île-de-France</h3>
        <div>
          <ul className="hm-flow">
            {topCities.map((c) => (
              <li key={`${c.deptSlug}/${c.slug}`}>
                <Link href={`/epaviste/${c.deptSlug}/${c.slug}`}><span>{c.name}</span></Link>
              </li>
            ))}
          </ul>
          <div className="hm-actions">
            <Link href="/zones" className="hm-btn hm-btn--red">Voir toutes les zones <ArrowRight size={18} weight="bold" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
