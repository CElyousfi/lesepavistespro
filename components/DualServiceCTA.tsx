'use client';

import { Phone, WhatsappLogo, ArrowRight } from '@phosphor-icons/react';
import ScrollAnimation from './ScrollAnimation';
import { Photo } from './Photo';
import { whatsappUrl } from '@/lib/whatsapp';

interface DualServiceCTAProps {
  className?: string;
}

export default function DualServiceCTA({ className = '' }: DualServiceCTAProps) {
  return (
    <section className={`photo-band py-24 md:py-32 ${className}`}>
      <div className="photo-band__media" aria-hidden="true"><Photo name="route" sizes="100vw" /></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <ScrollAnimation>
            {/* Header - Bold like Lorikeet's "Complex is our comfort zone" */}
            <div className="section-head mb-16">
              <h2 className="text-4xl md:text-6xl font-bold leading-[1.05] mb-6">
                Besoin d&apos;aide ?<br />
                <span className="text-brand-red">Contactez-nous</span>
              </h2>
              <p className="text-lg text-white/85 leading-relaxed">
                Épaviste ou rachat de voiture, nous sommes disponibles 7j/7 pour vous répondre
              </p>
            </div>
          </ScrollAnimation>

          {/* CTA Buttons - Clean and prominent */}
          <ScrollAnimation delay={0.2}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-8">
              <a
                href="tel:+33602427345"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-brand-red text-white rounded-xl font-semibold text-base hover:bg-brand-red/90 transition-all min-w-[220px]"
              >
                <Phone size={20} weight="bold" />
                06 02 42 73 45
              </a>
              <a
                href={whatsappUrl('Bonjour, je souhaite un devis')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-whatsapp text-brand-navy rounded-xl font-semibold text-base hover:bg-whatsapp-hover transition-all min-w-[220px]"
              >
                <WhatsappLogo size={20} weight="fill" />
                WhatsApp
              </a>
            </div>
          </ScrollAnimation>

          {/* Bottom link */}
          <ScrollAnimation delay={0.3}>
            <div>
              <button
                onClick={() => {
                  const formSection = document.querySelector('section:has(form)');
                  if (formSection) formSection.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-white font-semibold underline underline-offset-4 decoration-brand-gold"
              >
                Ou remplissez notre formulaire de devis gratuit
                <ArrowRight size={14} weight="bold" />
              </button>
            </div>
          </ScrollAnimation>
        </div>
      </div>
    </section>
  );
}
