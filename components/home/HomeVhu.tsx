import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { Photo } from '../Photo';

const POINTS = [
  ['Agrément préfectoral officiel', "Notre centre partenaire dispose de l'agrément VHU délivré par la préfecture, garantissant un traitement légal et conforme."],
  ['Recyclage écologique 95%', 'Dépollution complète, extraction des déchets dangereux et recyclage de 95% de la masse du véhicule.'],
  ['Certificat de destruction', "Certificat Cerfa n°14365*01 remis sous 15 jours. Annulation de l'immatriculation dans le SIV."],
];

export default function HomeVhu() {
  return (
    <section className="hm-vhu">
      <div className="hm-wrap hm-head hm-head--split">
        <div>
          <span className="hm-kicker">Certification</span>
          <h2 className="hm-h2">Centre VHU agréé préfecture</h2>
        </div>
        <p className="hm-lead">
          Votre véhicule est traité dans le strict respect de la réglementation environnementale par notre centre partenaire agréé.
        </p>
      </div>
      <div className="hm-vhu__stage">
        <div className="hm-vhu__photo" aria-hidden="true"><Photo name="vhu" sizes="(max-width: 1023px) 160vw, 100vw" /></div>
        <div className="hm-vhu__card">
          <div className="relative w-[150px] h-[83px]">
            <Image src="/images/centre-vhu-agree.webp" alt="Centre VHU Agréé - Partenaire avec centre VHU agréé N° PR9500003D" fill sizes="180px" className="object-contain object-left" />
          </div>
          <h3 className="hm-h3">Partenaire avec centre VHU agréé</h3>
          <p>
            Destruction légale et écologique de votre véhicule hors d&apos;usage dans un centre agréé par la préfecture.
          </p>
          <div className="hm-vhu__num">N° d&apos;agrément : PR9500003D</div>
        </div>
      </div>
      <div className="hm-wrap">
        <div className="hm-vhu__points">
          {POINTS.map(([t, d]) => (
            <div key={t}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
        <Link href="/conformite-vhu" className="hm-btn hm-btn--line">
          En savoir plus sur la conformité VHU
          <ArrowRight size={18} weight="bold" />
        </Link>
      </div>
    </section>
  );
}
