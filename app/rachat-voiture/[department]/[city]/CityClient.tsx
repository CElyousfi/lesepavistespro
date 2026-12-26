'use client';

import dynamic from 'next/dynamic';
import { AsidePhoto } from '@/components/Photo';
import { CurrencyEur, Shield, MapPin, Clock, CaretRight, Car } from '@phosphor-icons/react';
import Link from 'next/link';
import Header from '@/components/Header';
import LocationHero from '@/components/LocationHero';
import Breadcrumb from '@/components/Breadcrumb';
import QuickContact from '@/components/QuickContact';
import TrustBadges from '@/components/TrustBadges';
import ServiceCard from '@/components/ServiceCard';
import type { CityData, CityPageDepartment } from '@/lib/page-data';
import type { CityLocalData } from '@/lib/city-local-data';
import type { IdfTestimonial } from '@/data/idf-testimonials';
import type { IdfDeptContent } from '@/data/idf-extra-content';
import type { FaqItem } from '@/lib/faq';

const FAQ = dynamic(() => import('@/components/FAQ'), { ssr: true });
const CTASection = dynamic(() => import('@/components/CTASection'), { ssr: true });
const ConversionForm = dynamic(() => import('@/components/ConversionForm'), { ssr: true });
const FloatingWhatsApp = dynamic(() => import('@/components/FloatingWhatsApp'), { ssr: false });
const IdfInternalLinks = dynamic(() => import('@/components/IdfInternalLinks'), { ssr: true });
const IdfExtraContent = dynamic(() => import('@/components/IdfExtraContent'), { ssr: true });
const IdfFaq = dynamic(() => import('@/components/IdfFaq'), { ssr: true });
const IdfAeoSection = dynamic(() => import('@/components/IdfAeoSection'), { ssr: true });

interface CityRachatClientProps {
  city: CityData;
  department: CityPageDepartment;
  localData: CityLocalData | null;
  isIdf: boolean;
  idfDeptTestimonials?: IdfTestimonial[];
  idfDeptContent?: IdfDeptContent | null;
  /** « You are here » navigation map. */
  map?: React.ReactNode;
  faqItems?: FaqItem[];
  /** Two guides (blog posts) relevant to this service — IDF pages only. */
  guides?: Array<{ title: string; href: string }>;
}

export default function CityRachatClient({
  city,
  department,
  // localData drives the épaviste template's local sections; the rachat
  // template does not render them, so it is accepted and ignored.
  isIdf,
  idfDeptTestimonials = [],
  idfDeptContent = null,
  map,
  faqItems = [],
  guides = [],
}: CityRachatClientProps) {
  // Neighbours are pre-selected server-side (current city already excluded).
  const nearbyCities = department.nearbyCities.slice(0, 6);

  return (
    <>
      <Header />
      {/* Hero Section */}
      <LocationHero accentColor="gold">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb 
            items={[
              { label: 'Rachat Voiture', href: '/rachat-voiture' },
              ...(isIdf ? [{ label: 'Île-de-France', href: '/rachat-voiture/ile-de-france' }] : []),
              { label: `${department.name} (${department.code})`, href: `/rachat-voiture/${department.slug}` },
              { label: city.name }
            ]}
          />
        </div>

        <div className="inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-brand-navy/[0.05] border border-brand-navy/[0.08] mb-4 sm:mb-5">
          <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse"></span>
          <span className="text-xs sm:text-sm font-medium text-brand-navy/70">
            Rachat cash à {city.name}
          </span>
        </div>

        {isIdf && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-gold/10 border border-brand-gold/20 mb-8 sm:mb-10 ml-2">
            <span className="text-xs sm:text-sm font-semibold text-brand-gold/90">
              Certificat de destruction remis le jour de l&apos;enlèvement
            </span>
          </div>
        )}
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-[1.05] tracking-tight text-brand-navy">
          Rachat de voiture à {city.name} ({city.postalCode})&nbsp;:{' '}
          <br /><span className="text-brand-gold">paiement cash immédiat</span>
        </h1>
        
        <p className="text-base sm:text-lg md:text-xl text-neutral-600 mb-8 sm:mb-12 leading-relaxed max-w-2xl mx-auto">
          Nous rachetons tous types de véhicules à {city.name} :
          voitures d&apos;occasion en bon état, véhicules accidentés, voitures en panne,
          épaves, véhicules sans contrôle technique. Paiement cash immédiat.
          06 02 42 73 45.
        </p>

        {/* CTA Buttons */}
        <QuickContact 
          service="rachat" 
          location={`${city.name} (${city.postalCode})`}
          cityName={city.name}
          departmentName={department.name}
          className="justify-center mb-12 sm:mb-16"
        />

        {/* Trust Indicators */}
        <TrustBadges service="rachat" />
      </LocationHero>

      {map}

      {/* Service Description */}
      <section className="py-16 sm:py-24 bg-brand-surface">
        <div className="with-aside container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-brand-navy mb-6 sm:mb-8 leading-tight tracking-tight">
              Rachat de voiture <span className="text-brand-gold">à {city.name} ({city.postalCode})</span>
            </h2>
            <div className="space-y-6 text-neutral-600 text-lg leading-relaxed">
              <p className="mb-4">
                Vous habitez {city.name} et vous souhaitez vendre rapidement votre voiture ? 
                Notre service de rachat de véhicules intervient à {city.name} ({city.postalCode}) 
                pour acheter votre voiture au meilleur prix, quel que soit son état.
              </p>
              <p className="mb-4">
                Nous rachetons tous types de véhicules à {city.name} : voitures d&apos;occasion en bon état, 
                véhicules accidentés, voitures en panne, épaves, véhicules sans contrôle technique.
              </p>
            </div>
          </div>
          <AsidePhoto name="signature" />
        </div>
      </section>

      {/* Local Benefits */}
      <section className="py-16 sm:py-24 bg-white border-y border-neutral-200">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="section-head mb-10 sm:mb-16">
              <span className="text-brand-gold font-semibold text-sm mb-4 block">Nos Engagements</span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-brand-navy tracking-tight">
                Pourquoi nous choisir à {city.name} ?
              </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <ServiceCard
                icon={CurrencyEur}
                title="Meilleur prix garanti"
                description={`Nous vous proposons le meilleur prix pour votre véhicule à ${city.name}.`}
                color="orange"
              />
              <ServiceCard
                icon={Clock}
                title="Paiement immédiat"
                description={`Vous êtes payé immédiatement lors de l'enlèvement à ${city.name}.`}
                color="orange"
              />
              <ServiceCard
                icon={Shield}
                title="Service professionnel"
                description="Estimation gratuite, démarches administratives prises en charge."
                color="orange"
              />
              <ServiceCard
                icon={MapPin}
                title="Enlèvement gratuit"
                description={`Nous venons chercher votre véhicule gratuitement à ${city.name}.`}
                color="orange"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nearby Cities */}
      {nearbyCities.length > 0 && (
        <section className="py-16 sm:py-24 bg-brand-surface">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="section-head mb-10 sm:mb-16">
                <span className="inline-block text-brand-gold text-sm font-semibold mb-4">Villes proches</span>
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-brand-navy tracking-tight">
                  Rachat de voiture près de {city.name}
                </h2>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {nearbyCities.map((nearbyCity) => (
                  <Link
                    key={nearbyCity.slug}
                    href={`/rachat-voiture/${nearbyCity.deptSlug ?? department.slug}/${nearbyCity.slug}`}
                    className="row-link flex items-center gap-3 p-4 bg-white rounded-xl border border-neutral-200 hover:border-brand-gold/30 transition-all duration-300 group"
                  >
                    <MapPin size={18} weight="bold" className="text-brand-gold flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-brand-navy group-hover:text-brand-gold transition-colors truncate">
                        {nearbyCity.name}
                      </div>
                      <div className="text-xs text-neutral-500">{nearbyCity.postalCode}</div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="text-center mt-8">
                <Link
                  href={`/rachat-voiture/${department.slug}`}
                  className="inline-flex items-center gap-2 text-brand-gold hover:text-brand-gold/80 font-semibold transition-colors"
                >
                  Voir toutes les villes du {department.name}
                  <CaretRight size={16} weight="bold" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <CTASection />

      {/* Conversion Form */}
      <section className="py-16 sm:py-24 bg-white relative overflow-hidden border-t border-b border-neutral-200">
        <div className="container mx-auto px-4 relative z-10">
          <div className="form-split max-w-4xl mx-auto">
            <div className="section-head mb-8 sm:mb-10">
              <span className="inline-block text-brand-gold text-sm font-semibold mb-4">Estimation gratuite</span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-brand-navy mb-4 tracking-tight">
                Demandez votre estimation gratuite à {city.name}
              </h2>
              <p className="text-lg text-neutral-600">
                Remplissez le formulaire &bull; Paiement cash immédiat &bull; Meilleur prix garanti
              </p>
            </div>
            <ConversionForm trigger="inline" />
          </div>
        </div>
      </section>

      {/* Internal Linking - Related Services & Cities */}
      <section className="py-16 sm:py-24 bg-white border-t border-neutral-200">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Cross-link to Épaviste */}
            <div className="cell mb-8 sm:mb-12 p-5 sm:p-8 bg-white rounded-2xl border border-neutral-200 transition-all duration-500">
              <h3 className="text-lg font-bold text-brand-navy mb-3 flex items-center gap-2">
                <Car size={24} weight="fill" className="text-brand-red" />
                Votre voiture est une épave ?
              </h3>
              <p className="text-neutral-600 leading-relaxed text-sm mb-4">
                Découvrez notre service d&apos;enlèvement d&apos;épave à {city.name}. Service 100% gratuit, intervention rapide.
              </p>
              <Link
                href={`/epaviste/${department.slug}/${city.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-red hover:bg-brand-red/90 text-white rounded-xl font-semibold transition-all shadow-sm text-sm"
              >
                Épaviste à {city.name}
                <CaretRight size={16} weight="bold" />
              </Link>
            </div>

            {/* IDF: department, region and two guides (P2.3) */}
            {isIdf && (
              <div className="mb-8 sm:mb-12 grid sm:grid-cols-2 gap-4">
                <div className="cell p-5 bg-white rounded-2xl border border-neutral-200">
                  <h3 className="text-sm font-bold text-brand-navy mb-3">Autour de {city.name}</h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link href={`/rachat-voiture/${department.slug}`} className="text-neutral-700 hover:text-brand-red font-medium">
                        Rachat voiture {department.name} ({department.code})
                      </Link>
                    </li>
                    <li>
                      <Link href="/rachat-voiture/ile-de-france" className="text-neutral-700 hover:text-brand-red font-medium">
                        Rachat voiture Île-de-France
                      </Link>
                    </li>
                  </ul>
                </div>
                {guides.length > 0 && (
                  <div className="cell p-5 bg-white rounded-2xl border border-neutral-200">
                    <h3 className="text-sm font-bold text-brand-navy mb-3">Guides utiles</h3>
                    <ul className="space-y-2 text-sm">
                      {guides.map((g) => (
                        <li key={g.href}>
                          <Link href={g.href} className="text-neutral-700 hover:text-brand-red underline-offset-4 hover:underline">
                            {g.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Neighboring Cities */}
            {department.nearbyCities.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-brand-navy mb-6">
                  Rachat voiture dans les villes voisines
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {department.nearbyCities.map((neighborCity) => (
                      <Link
                        key={neighborCity.slug}
                        href={`/rachat-voiture/${neighborCity.deptSlug ?? department.slug}/${neighborCity.slug}`}
                        className="row-link flex items-center gap-3 p-4 bg-white rounded-xl border border-neutral-200 hover:border-brand-gold/30 transition-all duration-300 group"
                      >
                        <MapPin size={18} weight="bold" className="text-brand-gold flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-brand-navy group-hover:text-brand-gold transition-colors truncate">
                            {neighborCity.name}
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* IDF: extra hyper-local content */}
      {isIdf && idfDeptContent && (
        <IdfExtraContent
          deptContent={idfDeptContent}
          testimonials={idfDeptTestimonials}
          service="rachat"
          locationName={`${city.name} (${department.name})`}
          pageSlug={city.slug}
        />
      )}

      {/* IDF Internal Links */}
      {isIdf && (
        <IdfInternalLinks service="rachat-voiture" currentDeptSlug={department.slug} currentCitySlug={city.slug} />
      )}

      {/* AEO — questions extractibles par les IA */}
      {isIdf && (
        <IdfAeoSection
          clusters={['eligibilite', 'cas-particuliers']}
          service="rachat"
        />
      )}

      {/*
        FAQ — the item list is built server-side (local questions + IDF or
        generic questions) and is the SAME list the page turns into its single
        FAQPage node, so every schema question is visibly rendered.
      */}
      {isIdf && faqItems.length > 0 ? (
        <IdfFaq faqItems={faqItems} service="rachat" />
      ) : (
        <FAQ items={faqItems} />
      )}

      {/* Floating WhatsApp */}
      <FloatingWhatsApp />
    </>
  );
}
