import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import type { IdfCoverageCity, IdfCoverageDepartment } from '../IdfCoverage';

/** The 8 departments as one large index; the towns as running text. */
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

      <ul className="hm-index">
        {departments.map((dept) => (
          <li key={dept.slug}>
            <span className="plate hm-index__plate">{dept.code}</span>
            <h3>{dept.name}</h3>
            <p>{dept.cityCount} communes</p>
            <div className="hm-index__links">
              <Link href={`/epaviste/${dept.slug}`}>Épaviste {dept.name}</Link>
              <Link href={`/rachat-voiture/${dept.slug}`}>Rachat voiture {dept.name}</Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="hm-towns">
        <div>
          <h3 className="hm-h3">Villes les plus demandées en Île-de-France</h3>
          <p>Chaque page détaille les situations locales&nbsp;: parkings souterrains, fourrière, accès, documents.</p>
        </div>
        <div>
          <ul className="hm-flow">
            {topCities.map((city) => (
              <li key={`${city.deptSlug}/${city.slug}`}>
                <Link href={`/epaviste/${city.deptSlug}/${city.slug}`}>
                  <span>{city.name}</span>
                  <span className="hm-flow__code">{city.deptCode}</span>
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
