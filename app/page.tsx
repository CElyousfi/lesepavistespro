import './home.css';
import IdfHero from '@/components/home/HomeHero';
import IdfCoverage from '@/components/home/HomeDepartments';
import HomeNearMe from '@/components/home/HomeNearMe';
import HomeServices from '@/components/home/HomeServices';
import HomeProcess from '@/components/home/HomeProcess';
import HomeVhu from '@/components/home/HomeVhu';
import Coverage from '@/components/home/HomeCoverage';
import { HomeReviews, HomeClosing } from '@/components/home/HomeClosing';
import type { CoverageRegion, CoverageCity } from '@/components/Coverage';
import FAQ from '@/components/FAQ';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import ConversionForm from '@/components/ConversionForm';
import { getHomeStructuredData } from '@/lib/structured-data';
import { generateHomeMeta } from '@/lib/seo';
import { getEpaveRemovalHowToSchema } from '@/lib/schema';
import { regions as allRegions } from '@/lib/locations-complete';
import { IDF_REGION_SLUG } from '@/lib/idf';
import { getIdfDepartments, getTopIdfCities } from '@/lib/idf-cities';
import { RESPONSE_TIME_COPY } from '@/lib/business-claims';

export const metadata = generateHomeMeta();

/** How many of the most-searched IDF communes to surface above the fold. */
const TOP_IDF_CITIES = 16;

export default function Home() {
  const structuredData = getHomeStructuredData();
  const howToSchema = getEpaveRemovalHowToSchema();

  // Île-de-France first — everything below is derived from the dataset, so a
  // renamed or re-slugged commune can never leave a dead link on the homepage.
  const idfDepartments = getIdfDepartments().map(d => ({
    name: d.name,
    code: d.code,
    slug: d.slug,
    cityCount: d.cities.length,
  }));
  const topIdfCities = getTopIdfCities(TOP_IDF_CITIES).map(c => ({
    name: c.name,
    slug: c.slug,
    deptSlug: c.deptSlug,
    deptCode: c.deptCode,
  }));

  // National coverage keeps its section further down — nothing is removed.
  const overseasSlugs = ['guadeloupe', 'martinique', 'guyane', 'la-reunion', 'mayotte'];
  const rawRegions = allRegions.filter(r => !overseasSlugs.includes(r.slug));
  const coverageRegions: CoverageRegion[] = [
    ...rawRegions.filter(r => r.slug === IDF_REGION_SLUG),
    ...rawRegions.filter(r => r.slug !== IDF_REGION_SLUG),
  ].map(r => ({
    name: r.name,
    slug: r.slug,
    deptCount: r.departments.length,
    cityCount: r.departments.reduce((sum, d) => sum + d.cities.length, 0),
  }));
  const keyDepts = allRegions
    .filter(r => r.slug !== IDF_REGION_SLUG && !overseasSlugs.includes(r.slug))
    .flatMap(r => r.departments)
    .slice(0, 12);
  const coverageCities: CoverageCity[] = keyDepts.flatMap(dept =>
    dept.cities.slice(0, 1).map(city => ({ name: city.name, slug: city.slug, deptSlug: dept.slug }))
  );

  return (
    <>
      {structuredData.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      <div className="hm min-h-screen bg-white">
        <main>
          <IdfHero departments={idfDepartments} />
          <IdfCoverage departments={idfDepartments} topCities={topIdfCities} />
          <HomeNearMe />
          <HomeServices />
          <HomeProcess />

          <section className="hm-quote">
            <div className="hm-wrap">
              <div className="hm-quote__head">
                <span className="hm-kicker">Devis gratuit</span>
                <h2 className="hm-h2">Obtenez votre devis en 2 minutes</h2>
                <p className="hm-lead">
                  Remplissez le formulaire&nbsp;: {RESPONSE_TIME_COPY.toLowerCase()}
                </p>
              </div>
              <ConversionForm trigger="inline" />
            </div>
          </section>

          <HomeVhu />
          <Coverage regions={coverageRegions} topCities={coverageCities} />
          <HomeReviews />
          <HomeClosing />
          <FAQ />
        </main>

        <Footer />
        <FloatingWhatsApp />
      </div>
    </>
  );
}
