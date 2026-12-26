'use client';

import Image from 'next/image';
import { ArrowRight, Phone, WhatsappLogo } from '@phosphor-icons/react';
import { whatsappUrl } from '@/lib/whatsapp';

export function HomeReviews() {
  return (
    <section className="hm-wrap hm-reviews">
      <div>
        <span className="hm-kicker">Témoignages</span>
        <h2 className="hm-h2">Avis clients</h2>
      </div>
      <div>
        <p className="hm-reviews__text">
          Nous collectons actuellement les avis de nos clients.
          Vous avez fait appel à nos services ? Partagez votre expérience en nous contactant directement.
        </p>
        <a href="tel:+33602427345" className="hm-btn hm-btn--line">Laissez votre avis : 06 02 42 73 45</a>
      </div>
    </section>
  );
}

/** The truck that arrived in the hero leaves with the car. */
export function HomeClosing() {
  return (
    <section className="hm-close">
      <div className="hm-wrap">
        <h2>
          Besoin d&apos;aide ?<br />
          <span>Contactez-nous</span>
        </h2>
        <div className="hm-close__copy">
          <p>Épaviste ou rachat de voiture, nous sommes disponibles 7j/7 pour vous répondre</p>
          <div className="hm-actions">
            <a href="tel:+33602427345" className="hm-btn hm-btn--white">
              <Phone size={20} weight="bold" />
              06 02 42 73 45
            </a>
            <a href={whatsappUrl('Bonjour, je souhaite un devis')} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn--wa">
              <WhatsappLogo size={22} weight="fill" />
              WhatsApp
            </a>
          </div>
          <button
            type="button"
            onClick={() => document.querySelector('section:has(form)')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Ou remplissez notre formulaire de devis gratuit
            <ArrowRight size={16} weight="bold" />
          </button>
        </div>
      </div>
      <div className="hm-close__truck" aria-hidden="true">
        <Image src="/photos/depanneuse-arriere.webp" alt="" width={1900} height={1067} sizes="(max-width: 1023px) 95vw, 56vw" />
      </div>
    </section>
  );
}
