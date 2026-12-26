import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { Photo } from '../Photo';

const SERVICES = [
  {
    href: '/epaviste',
    photo: 'enlevement' as const,
    title: "Enlèvement d'Épave",
    text: 'Service 100% gratuit pour tous véhicules. Intervention rapide sous 24h et remise immédiate du certificat de destruction.',
    points: ['100% Gratuit & Agréé VHU', 'Tous véhicules acceptés', 'Démarches administratives incluses'],
    cta: 'En savoir plus',
  },
  {
    href: '/rachat-voiture',
    photo: 'rachat' as const,
    title: 'Rachat Cash',
    text: "Nous rachetons votre véhicule au meilleur prix, qu'il soit roulant, en panne ou accidenté. Paiement immédiat.",
    points: ['Paiement Cash / Virement', 'Estimation en ligne gratuite', 'Reprise immédiate'],
    cta: 'Estimer mon véhicule',
  },
];

/** Two photographs, edge to edge, with only a title. The text appears in place over the one you point at (always visible on touch screens). */
export default function HomeServices() {
  return (
    <section className="hm-services">
      <div className="hm-wrap hm-head hm-head--split">
        <div>
          <span className="hm-kicker">Nos services</span>
          <h2 className="hm-h2">Votre solution complète</h2>
        </div>
        <p className="hm-lead">Choisissez le service dont vous avez besoin</p>
      </div>
      <div className="hm-split">
        {SERVICES.map((s) => (
          <Link key={s.href} href={s.href} className="hm-panel">
            <div className="hm-panel__photo"><Photo name={s.photo} sizes="(max-width: 1023px) 100vw, 70vw" /></div>
            <h3>{s.title}</h3>
            <div className="hm-panel__more">
              <p>{s.text}</p>
              <ul>
                {s.points.map((p) => <li key={p}><span>{p}</span></li>)}
              </ul>
              <div className="hm-panel__cta">
                {s.cta}
                <ArrowRight size={22} weight="bold" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
