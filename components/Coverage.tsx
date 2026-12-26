'use client';

import Link from 'next/link';
import { MapPin, ArrowRight } from '@phosphor-icons/react';
import ScrollAnimation from './ScrollAnimation';

export interface CoverageRegion {
  name: string;
  slug: string;
  deptCount: number;
  cityCount: number;
}

export interface CoverageCity {
  name: string;
  slug: string;
  deptSlug: string;
}

interface CoverageProps {
  regions: CoverageRegion[];
  topCities: CoverageCity[];
}

const Coverage = ({ regions, topCities }: CoverageProps) => {

  return (
    <section id="couverture" className="py-20 md:py-28 bg-brand-surface relative">

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <ScrollAnimation>
            <div className="section-head max-w-3xl mb-16">
              <span className="inline-block text-brand-red text-sm font-semibold mb-4">Couverture nationale</span>
              <h2 className="text-3xl md:text-5xl font-bold text-brand-navy mb-4 tracking-tight">
                Nous intervenons aussi partout en France
              </h2>
              <p className="text-lg text-neutral-600 leading-relaxed">
                Notre base est en Île-de-France, mais l&apos;enlèvement d&apos;épave et le rachat de voiture sont
                organisés dans les 18 régions et 101 départements, soit plus de 34&nbsp;900 communes.
              </p>
            </div>
          </ScrollAnimation>

          {/* IDF priority signal */}
          <ScrollAnimation>
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 text-base">
                <MapPin size={16} weight="bold" className="text-brand-red" />
                <span className="font-semibold text-brand-navy">Notre base&nbsp;:</span>
                <Link href="/epaviste/ile-de-france" className="text-brand-red font-bold hover:underline">
                  Île-de-France
                </Link>
                <span className="text-neutral-400">·</span>
                <Link href="/zones" className="text-brand-navy font-semibold hover:underline">
                  Toutes les zones
                </Link>
              </div>
            </div>
          </ScrollAnimation>

          {/* Regions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-12">
            {regions.map((region, index) => (
              <ScrollAnimation key={region.slug} delay={index * 0.03}>
                <Link
                  href={`/epaviste/${region.slug}`}
                  className="cell block bg-white rounded-xl p-5 border border-neutral-200 hover:border-brand-navy transition-all duration-300 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="icon-bare flex flex-shrink-0 transition-colors">
                      <MapPin size={18} weight="bold" className="text-brand-red" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-brand-navy group-hover:text-brand-red transition-colors truncate">
                        {region.name}
                      </h3>
                      <p className="text-xs text-neutral-500">
                        {region.deptCount} dép. &middot; {region.cityCount} communes
                      </p>
                    </div>
                  </div>
                </Link>
              </ScrollAnimation>
            ))}
          </div>

          {/* Key Cities */}
          <ScrollAnimation>
            <div className="">
              <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-6">
                Principales villes desservies hors Île-de-France
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {topCities.map((city, index) => (
                  <Link
                    key={index}
                    href={`/epaviste/${city.deptSlug}/${city.slug}`}
                    className="row-link flex items-center gap-2 py-2.5 px-3 bg-white rounded-lg text-sm font-medium text-neutral-600 hover:bg-brand-red/5 hover:text-brand-red border border-neutral-100 hover:border-brand-red/20 transition-all"
                  >
                    <MapPin size={14} weight="bold" className="flex-shrink-0 text-brand-red/50" />
                    <span className="truncate">{city.name}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-8">
                <Link 
                  href="/zones"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red text-white rounded-xl font-semibold text-sm hover:bg-brand-red/90 transition-all"
                >
                  Voir toutes les zones
                  <ArrowRight size={16} weight="bold" />
                </Link>
              </div>
            </div>
          </ScrollAnimation>
        </div>
      </div>
    </section>
  );
};

export default Coverage;