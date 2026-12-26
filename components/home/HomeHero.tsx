import Link from 'next/link';
import Image from 'next/image';
import Header from '../Header';
import HeroCtas from '../HeroCtas';
import { IDF_STATS } from '@/lib/idf';

interface HomeHeroProps {
  departments: Array<{ name: string; code: string; slug: string }>;
}

/**
 * The logo, full size: the navy truck in front of the red sun, standing on
 * the navy road that carries the figures. Text is static HTML (LCP).
 */
export default function HomeHero({ departments }: HomeHeroProps) {
  return (
    <>
      <Header />
      <section className="hm-hero">
        <div className="hm-hero__status">
          <span aria-hidden="true" />
          Épaviste agréé VHU · Paris &amp; Île-de-France · 24h/24
        </div>
        <h1 className="hm-hero__title">
          Épaviste en <span className="whitespace-nowrap">Île-de-France&nbsp;:</span>
          <br />
          <span>enlèvement d&apos;épave gratuit</span>
        </h1>
        <div className="hm-hero__copy">
          <p className="hm-hero__lead">
            Enlèvement d&apos;épave 100&nbsp;% gratuit et rachat de voiture à Paris et dans les 8 départements
            d&apos;Île-de-France&nbsp;: intervention sous 2&nbsp;h en petite couronne, certificat de destruction remis
            sur place, 7j/7 et 24h/24.
          </p>
          <p className="hm-hero__depts">
            {departments.map((d, i) => (
              <span key={d.slug}>
                <Link href={`/epaviste/${d.slug}`}>
                  {d.name} ({d.code})
                </Link>
                {i < departments.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
          <HeroCtas />
        </div>
        <div className="hm-hero__stage" aria-hidden="true">
          <div className="hm-sun" />
          <div className="hm-hero__truck">
            <Image src="/photos/depanneuse-face.webp" alt="" width={1900} height={1056} priority fetchPriority="high" sizes="(max-width: 1023px) 108vw, 66vw" />
          </div>
        </div>
      </section>

      <section className="hm-figures">
        <dl>
          {IDF_STATS.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd className="hm-figures__n">{stat.number}</dd>
              <dd>{stat.description}</dd>
            </div>
          ))}
        </dl>
        <p>
          <Link href="/avis">Avis clients et déroulement du service</Link>
        </p>
      </section>
    </>
  );
}
