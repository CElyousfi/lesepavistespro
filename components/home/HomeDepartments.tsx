import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import IdfMap from './IdfMap';
import type { IdfCoverageCity, IdfCoverageDepartment } from '../IdfCoverage';

/** The 8 departments on a map; the towns as the signs at the entrance of each town. */
export default function HomeDepartments({ departments, topCities }: { departments: IdfCoverageDepartment[]; topCities: IdfCoverageCity[] }) {
  return (
    <section id="ile-de-france" className="hm-wrap hm-depts">
      <div className="hm-head hm-head--split">
        <div>
          <span className="hm-kicker">Île-de-France</span>
          <h2 className="hm-h2">Les 8 départements d&apos;Île-de-France</h2>
        </div>
        <p className="hm-lead">
          Choisissez votre département pour l&apos;enlèvement gratuit de votre épave ou le rachat de votre voiture.
          Paris et petite couronne&nbsp;: intervention sous 2&nbsp;h.
        </p>
      </div>

      <IdfMap departments={departments} />

      <div className="hm-towns">
        <div>
          <h3 className="hm-h3">Villes les plus demandées en Île-de-France</h3>
          <p>Chaque page détaille les situations locales&nbsp;: parkings souterrains, fourrière, accès, documents.</p>
        </div>
        <div>
          <ul className="signs">
            {topCities.map((city) => (
              <li key={`${city.deptSlug}/${city.slug}`}>
                <Link href={`/epaviste/${city.deptSlug}/${city.slug}`}>
                  <span>{city.name}</span>
                  <span className="signs__code">{city.deptCode}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hm-actions">
            <Link href="/epaviste/ile-de-france" className="hm-btn hm-btn--red">
              Épaviste Île-de-France <ArrowRight size={18} weight="bold" />
            </Link>
            <Link href="/rachat-voiture/ile-de-france" className="hm-btn hm-btn--line">
              Rachat voiture Île-de-France <ArrowRight size={18} weight="bold" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
