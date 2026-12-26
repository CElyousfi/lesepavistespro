import Link from 'next/link';
import { getIdfDepartments } from '@/lib/idf-cities';
import { idfLocative } from '@/lib/idf';
import NearMeButton from '@/components/NearMeButton';

export default function HomeNearMe() {
  return (
    <section className="hm-near" id="pres-de-chez-vous">
      <div className="hm-wrap">
        <h2 className="hm-h2">Épaviste près de chez vous</h2>
        <p className="hm-lead">
          Choisissez votre département, ou laissez-nous trouver les communes les plus proches de vous.
        </p>
        <ul>
          {getIdfDepartments().map((d) => (
            <li key={d.slug}>
              <Link href={`/epaviste/${d.slug}`}>
                <span className="block font-bold">{d.name} ({d.code})</span>
                <span className="block">Épaviste {idfLocative(d.code, d.name)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <NearMeButton service="epaviste" />
      </div>
    </section>
  );
}
