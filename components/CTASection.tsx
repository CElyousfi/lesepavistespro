import React from 'react';
import { Phone, WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import { Photo } from './Photo';
import { whatsappUrl } from '@/lib/whatsapp';

const CTASection = () => {
  return (
    <section className="photo-band py-24 md:py-32">
      <div className="photo-band__media" aria-hidden="true"><Photo name="route" sizes="100vw" /></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-[1.05] tracking-tight">
          Besoin d&apos;un enlèvement<br /><span className="text-brand-gold">urgent ?</span>
        </h2>
        <p className="text-white/85 text-lg max-w-2xl mb-10">
          Nos épavistes agréés interviennent 7j/7 partout en France.
          Service 100% gratuit et conforme à la loi.
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-10">
          <a
            href="tel:+33602427345"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-brand-red text-white rounded-xl font-semibold text-base hover:bg-brand-red/90 transition-all min-w-[220px]"
          >
            <Phone size={20} weight="bold" />
            06 02 42 73 45
          </a>

          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-whatsapp text-brand-navy rounded-xl font-semibold text-base hover:bg-whatsapp-hover transition-all min-w-[220px]"
          >
            <WhatsappLogo size={20} weight="fill" />
            WhatsApp
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-white/85 text-sm font-medium">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-brand-gold rounded-full"></span>
            Intervention 24/7
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-brand-gold rounded-full"></span>
            Agrément VHU
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-brand-gold rounded-full"></span>
            Certificat immédiat
          </span>
        </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
