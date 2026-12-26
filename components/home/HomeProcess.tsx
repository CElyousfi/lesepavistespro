'use client';

import { useEffect, useRef, useState } from 'react';
import { fr } from '@/lib/typo';
import { Photo, type PhotoName } from '../Photo';

const STEP_PHOTOS: PhotoName[] = ['appel', 'pavillon', 'vhu', 'cles'];

const steps = [
  {
    number: '01',
    title: 'Prise de contact',
    description: 'Contactez-nous par téléphone au 06 02 42 73 45 ou via notre formulaire. Nous vous proposons un rendez-vous selon vos disponibilités. Devis gratuit et sans engagement.',
  },
  {
    number: '02',
    title: 'Enlèvement de l\'épave',
    description: 'Nos épavistes professionnels se déplacent avec une dépanneuse. Nous récupérons votre véhicule gratuitement, même en sous-sol. Nous prenons en charge tous les documents nécessaires.',
  },
  {
    number: '03',
    title: 'Certificat de destruction',
    description: 'Votre véhicule est acheminé vers notre centre VHU agréé préfecture. Dépollution complète et recyclage aux normes européennes. Certificat de destruction délivré sous 15 jours.',
  },
  {
    number: '04',
    title: 'Paiement immédiat',
    description: 'Si rachat de véhicule : paiement immédiat par chèque, espèces ou virement bancaire. Vous n\'avez rien à faire, nous gérons toutes les démarches administratives !',
  },
];

/** The photograph stays; it changes with the step you are reading. */
export default function HomeProcess() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="comment-ca-marche" className="hm-process">
      <div className="hm-process__photo" aria-hidden="true">
        {STEP_PHOTOS.map((name, i) => (
          <div key={name} className={i === active ? 'is-on' : ''}>
            <Photo name={name} sizes="(max-width: 1023px) 100vw, 1500px" />
          </div>
        ))}
      </div>
      <div className="hm-process__text">
        <div className="hm-process__head">
          <span className="hm-kicker">Comment ça marche</span>
          <h2 className="hm-h2">Notre méthodologie</h2>
        </div>
        <ol>
          {steps.map((step, i) => (
            <li key={step.number} data-step={i} ref={(el) => { items.current[i] = el; }} className={i === active ? 'is-on' : ''}>
              <div className="hm-process__n">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{fr(step.description)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
