import type { Metadata } from 'next';
import { HeroMedia } from '@/components/Photo';
import Link from 'next/link';
import { MapPin } from '@phosphor-icons/react/dist/ssr';
import Header from '@/components/Header';
import FranceNav from '@/components/map/FranceNav';
import { METRO_REGIONS } from '@/components/map/regions';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import { regions, allDepartments } from '@/lib/locations-complete';
import { generateZonesMeta } from '@/lib/seo';
import { getBreadcrumbSchema } from '@/lib/schema';
import VHUCertification from '@/components/VHUCertification';
import { whatsappUrl } from '@/lib/whatsapp';

export const metadata: Metadata = generateZonesMeta();

export default function ZonesPage() {
  // Pre-compute minimal data to avoid serializing full location tree to client
  const totalCities = allDepartments.reduce((sum, dept) => sum + dept.cities.length, 0);
  const totalDepartments = allDepartments.length;
  const totalRegions = regions.length;

  const zonesRegions = regions.map(r => ({
    name: r.name,
    slug: r.slug,
    deptCount: r.departments.length,
    cityCount: r.departments.reduce((sum, d) => sum + d.cities.length, 0),
    departments: r.departments
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(d => ({ name: d.name, code: d.code, slug: d.slug, cityCount: d.cities.length })),
  }));

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Accueil', url: 'https://www.lesepavistespro.fr' },
    { name: 'Zones d\'intervention', url: 'https://www.lesepavistespro.fr/zones' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />
      
      {/* Hero Section */}
      <section className="hero-photo hero-photo--short">
        <HeroMedia name="route" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-brand-navy/[0.05] border border-brand-navy/[0.08] mb-10">
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse"></span>
              <span className="text-sm font-medium text-brand-navy/70">Service disponible 24h/24, 7j/7</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-[1.05] tracking-tight text-brand-navy">
              Nos Zones d&apos;Intervention
              <br /><span className="text-brand-red">partout en France</span>
            </h1>
            
            <p className="text-lg text-neutral-600 mb-12 leading-relaxed max-w-2xl mx-auto">
              Nous intervenons dans <strong className="text-brand-navy">{totalCities.toLocaleString('fr-FR')} communes</strong> réparties sur <strong className="text-brand-navy">{totalDepartments} départements</strong> et <strong className="text-brand-navy">{totalRegions} régions</strong> pour l&apos;enlèvement d&apos;épave gratuit et le rachat de voiture.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:+33602427345"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-brand-red text-white rounded-xl font-semibold hover:bg-brand-red/90 transition-all"
              >
                06 02 42 73 45
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-whatsapp text-brand-navy rounded-xl font-semibold hover:bg-whatsapp-hover transition-all"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <FranceNav service="epaviste" choose regions={METRO_REGIONS} />

      {/* Departments & Cities List */}
      <section className="py-16 md:py-24 bg-brand-surface">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
              <div className="stat-cell text-center p-6 bg-white rounded-2xl border border-neutral-200">
                <div className="text-4xl font-bold mb-1 text-brand-navy">{totalRegions}</div>
                <div className="text-sm text-neutral-500">Régions</div>
              </div>
              <div className="stat-cell text-center p-6 bg-white rounded-2xl border border-neutral-200">
                <div className="text-4xl font-bold mb-1 text-brand-red">{totalCities}</div>
                <div className="text-sm text-neutral-500">Villes</div>
              </div>
              <div className="stat-cell text-center p-6 bg-white rounded-2xl border border-neutral-200">
                <div className="text-4xl font-bold mb-1 text-brand-navy">24/7</div>
                <div className="text-sm text-neutral-500">Disponibilité</div>
              </div>
              <div className="stat-cell text-center p-6 bg-white rounded-2xl border border-neutral-200">
                <div className="text-4xl font-bold mb-1 text-brand-gold">100%</div>
                <div className="text-sm text-neutral-500">Gratuit</div>
              </div>
            </div>

            {/* Regions & Departments List */}
            <div className="zones">
              {zonesRegions.map((region) => (
                <div key={region.slug} className="cell zone">
                  {/* Region Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <MapPin size={24} weight="bold" className="text-brand-red" />
                      <h2 className="text-xl md:text-2xl font-bold text-brand-navy">
                        {region.name}
                      </h2>
                    </div>
                    <p className="text-neutral-500 text-sm">
                      {region.deptCount} départements • {region.cityCount.toLocaleString('fr-FR')} communes couvertes
                    </p>
                  </div>

                  {/* Departments Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {region.departments.map((dept) => (
                        <Link
                          key={dept.slug}
                          href={`/epaviste/${dept.slug}`}
                          className="row-link group p-3 bg-brand-surface hover:bg-neutral-100 border border-neutral-200 hover:border-brand-red/20 rounded-xl transition-all duration-300"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-semibold text-sm text-brand-navy group-hover:text-brand-red transition-colors">
                                {dept.name} ({dept.code})
                              </div>
                              <div className="text-xs text-neutral-500">
                                {dept.cityCount} communes
                              </div>
                            </div>
                            <div className="text-neutral-400 group-hover:text-brand-red transition-colors">
                              →
                            </div>
                          </div>
                        </Link>
                      ))}
                  </div>

                  {/* Region Links */}
                  <div className="mt-6 pt-6 border-t border-neutral-200 flex flex-wrap gap-3">
                    <Link
                      href={`/epaviste/${region.slug}`}
                      className="chip inline-flex items-center gap-2 px-4 py-2 bg-brand-red/10 hover:bg-brand-red/20 text-brand-red rounded-full font-semibold transition-all text-sm"
                    >
                      Épaviste {region.name}
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="zone-call">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
                Votre ville n&apos;est pas listée ?
              </h2>
              <p className="text-lg text-neutral-300 mb-8 max-w-2xl mx-auto">
                Contactez-nous ! Nous intervenons partout en France et pouvons nous déplacer dans votre commune.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="tel:+33602427345"
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-brand-red text-white rounded-xl font-semibold hover:bg-brand-red/90 transition-all"
                >
                  06 02 42 73 45
                </a>
                <a
                  href={whatsappUrl('Bonjour, je souhaite obtenir un devis')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-whatsapp text-brand-navy rounded-xl font-semibold hover:bg-whatsapp-hover transition-all"
                >
                  Nous contacter
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VHUCertification />
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
