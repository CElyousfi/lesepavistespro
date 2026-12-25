import Link from 'next/link';
import Header from './Header';
import HeroCtas from './HeroCtas';
import { HeroMedia } from './Photo';
import { IDF_STATS } from '@/lib/idf';

interface IdfHeroProps {
  departments: Array<{ name: string; code: string; slug: string }>;
}

/**
 * Homepage hero — Île-de-France first. Server component: the H1 and the
 * intro copy are in the static HTML with no animation / opacity:0 state, so
 * the LCP text paints immediately (P4.3). Only the CTA row is a client island.
 */
export default function IdfHero({ departments }: IdfHeroProps) {
  return (
    <>
      <Header />

      <section className="hero-photo">
        <HeroMedia name="paris" />
        <div className="container mx-auto px-4">
          <div>
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-brand-navy/[0.05] border border-brand-navy/[0.08] mb-10">
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse"></span>
              <span className="text-sm font-medium text-brand-navy/70">Épaviste agréé VHU · Paris &amp; Île-de-France · 24h/24</span>
            </div>

            <h1 className="font-bold">
              Épaviste en <span className="whitespace-nowrap">Île-de-France&nbsp;:</span>
              <br />
              <span className="text-brand-red">enlèvement d&apos;épave gratuit</span>
            </h1>

            <p className="mb-5">
              Enlèvement d&apos;épave 100&nbsp;% gratuit et rachat de voiture à Paris et dans les 8 départements
              d&apos;Île-de-France&nbsp;: intervention sous 2&nbsp;h en petite couronne, certificat de destruction remis
              sur place, 7j/7 et 24h/24.
            </p>

            <p className="mb-8 text-sm">
              {departments.map((d, i) => (
                <span key={d.slug}>
                  <Link href={`/epaviste/${d.slug}`} className="text-brand-navy font-medium hover:text-brand-red underline-offset-4 hover:underline">
                    {d.name} ({d.code})
                  </Link>
                  {i < departments.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </p>

            <HeroCtas />
          </div>
        </div>

      </section>

      {/* Verifiable IDF facts only — no invented client counts here. */}
      <section className="bg-white border-b border-neutral-200">
        <div className="container mx-auto px-4 py-8 lg:py-10">
          <dl className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-y-8 md:divide-x divide-neutral-200">
            {IDF_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col pr-4 md:px-6 md:first:pl-0">
                <dt className="text-sm text-brand-navy font-semibold order-2 mt-1">{stat.label}</dt>
                <dd className="text-3xl md:text-4xl font-bold text-brand-navy [font-stretch:114%] order-1">{stat.number}</dd>
                <dd className="text-sm text-neutral-600 order-3">{stat.description}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-6xl mx-auto text-sm text-neutral-600 mt-7">
            <Link href="/avis" className="underline underline-offset-4 hover:text-brand-navy">Avis clients et déroulement du service</Link>
          </p>
        </div>
      </section>
    </>
  );
}
