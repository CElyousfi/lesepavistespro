import Link from 'next/link';
import Image from 'next/image';
import { getIdfDepartments, getTopIdfCities } from '@/lib/idf-cities';
import { getIdfIntents } from '@/data/idf-intents';
import { NAP } from '@/lib/nap';

/** Most-populated IDF communes linked from every page. */
const FOOTER_IDF_CITIES = 20;
/** Épaviste situation pages shown in the footer (S2.1) — 6 max. */
const FOOTER_INTENTS: Record<string, string> = {
  'sans-carte-grise': 'Épave sans carte grise',
  'parking-souterrain': 'Épave en parking souterrain',
  fourriere: 'Voiture en fourrière',
  'voiture-brulee': 'Voiture brûlée',
  'succession-deces': 'Voiture d’un parent décédé',
  'vehicule-accidente': 'Véhicule accidenté',
};

/**
 * Site footer — server component so the Île-de-France links are derived
 * from the dataset (INSEE population), never a hardcoded slug list. Client
 * page templates must not import it: the route renders it after them.
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();
  const departments = getIdfDepartments();
  const topCities = getTopIdfCities(FOOTER_IDF_CITIES);
  const intents = getIdfIntents('epaviste').filter((i) => i.slug in FOOTER_INTENTS).slice(0, 6);

  return (
    <footer data-nosnippet className="foot">
      <Link href="/" className="foot__brand">
        LesEpavistes<span>pro</span>
      </Link>

      <div className="foot__cols">
        <p className="foot__lead">
          Épaviste agréé VHU en Île-de-France&nbsp;: enlèvement d&apos;épave gratuit et rachat de véhicules à Paris et dans
          les 8 départements franciliens. Intervention aussi partout en France.
        </p>

        <div>
          <h4>Services</h4>
          <ul>
            <li><Link href="/epaviste">Enlèvement d&apos;Épave</Link></li>
            <li><Link href="/rachat-voiture">Rachat de Voiture</Link></li>
            <li><Link href="/epaviste/ile-de-france">Épaviste Île-de-France</Link></li>
            <li><Link href="/rachat-voiture/ile-de-france">Rachat voiture Île-de-France</Link></li>
            <li><Link href="/zones">Toute la France</Link></li>
            <li><Link href="/blog">Conseils &amp; Actus</Link></li>
          </ul>
        </div>

        <div>
          <h4>Informations</h4>
          <ul>
            <li><Link href="/mentions-legales">Mentions Légales</Link></li>
            <li><Link href="/politique-de-confidentialite">Confidentialité</Link></li>
            <li><Link href="/cookies">Cookies</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/avis">Avis clients</Link></li>
            <li><Link href="/documents">Documents</Link></li>
            <li><Link href="/conformite-vhu">Conformité VHU</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="foot__contact">
          <h4>Contact</h4>
          <ul>
            <li>
              <a href={`tel:${NAP.phoneE164}`} className="big">{NAP.phone}</a>
              <br /><span>7j/7, 24h/24</span>
            </li>
            {/* lib/nap.ts — the former contact@lesepavistes.pro had no MX record */}
            <li><a href={`mailto:${NAP.email}`} className="break-all">{NAP.email}</a></li>
            <li><span>{NAP.streetAddress ? `${NAP.streetAddress}, ${NAP.postalCode} ${NAP.addressLocality}` : NAP.serviceArea}</span></li>
          </ul>
        </div>
      </div>

      {/* Île-de-France: departments (both services) + top communes */}
      <nav aria-label="Île-de-France" className="foot__idf">
        <h4>Épaviste et rachat de voiture en Île-de-France</h4>
        <ul className="foot__depts">
          {departments.map((d) => (
            <li key={d.slug}>
              <Link href={`/epaviste/${d.slug}`}>
                {d.name} ({d.code})
              </Link>
              <span> · </span>
              <Link href={`/rachat-voiture/${d.slug}`}>
                rachat
              </Link>
            </li>
          ))}
        </ul>
        <ul className="foot__run">
          {intents.map((i) => (
            <li key={i.slug}>
              <Link href={`/epaviste/ile-de-france/${i.slug}`}>
                {FOOTER_INTENTS[i.slug]}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="foot__run">
          {topCities.map((c) => (
            <li key={`${c.deptSlug}/${c.slug}`}>
              <Link href={`/epaviste/${c.deptSlug}/${c.slug}`}>
                Épaviste {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="foot__vhu">
        <div>
          <Image src="/images/centre-vhu-agree.webp" alt="Centre VHU Agréé" fill sizes="112px" className="object-contain" />
        </div>
        <p>
          Partenaire centre VHU agréé · <span>N° PR9500003D</span>
        </p>
      </div>

      <div className="foot__end">
        <p>
          &copy; {currentYear} LesEpavistespro. Tous droits réservés.
        </p>
        <div>
          <Link href="/mentions-legales">Mentions Légales</Link>
          <Link href="/politique-de-confidentialite">Confidentialité</Link>
          <Link href="/cookies">Cookies</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
