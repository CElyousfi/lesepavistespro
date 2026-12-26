import Link from 'next/link';
import { getIdfDepartments } from '@/lib/idf-cities';
import { idfLocative } from '@/lib/idf';
import NearMeButton from '@/components/NearMeButton';

/**
 * « Près de chez vous » (S3.4) — for « … autour de moi » searches (25 % of
 * clicks on the 5 Oct 2026 import). The 8 departments are server-rendered
 * (crawlable, and the answer without permission); the opt-in button adds the
 * 5 nearest communes.
 */
/**
 * `showDepartments={false}` on pages that already list the 8 departments right
 * below (the IDF region hubs), to avoid duplicate links and page weight.
 */
export default function NearMe({ service = 'epaviste', showDepartments = true }: { service?: 'epaviste' | 'rachat-voiture'; showDepartments?: boolean }) {
  const label = service === 'rachat-voiture' ? 'Rachat voiture' : 'Épaviste';
  return (
    <section className={`hm-near ${showDepartments ? '' : 'hm-near--short'}`} id="pres-de-chez-vous">
      <div className="hm-wrap">
        <h2 className="hm-h2">{label} près de chez vous</h2>
        <p className="hm-lead">
          {showDepartments
            ? 'Choisissez votre département, ou laissez-nous trouver les communes les plus proches de vous.'
            : 'Laissez-nous trouver les communes les plus proches de vous, ou choisissez votre département ci-dessous.'}
        </p>
        {showDepartments && (
          <ul>
            {getIdfDepartments().map((d) => (
              <li key={d.slug}>
                <Link href={`/${service}/${d.slug}`}>
                  <span className="block font-bold">{d.name} ({d.code})</span>
                  <span className="block">{label} {idfLocative(d.code, d.name)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <NearMeButton service={service} />
      </div>
    </section>
  );
}
