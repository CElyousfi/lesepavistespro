'use client';

import Link from 'next/link';
import { Photo } from './Photo';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';

interface ServiceSelectorProps {
  className?: string;
}

export default function ServiceSelector({ className = '' }: ServiceSelectorProps) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8 lg:gap-12 ${className}`}>
      {/* Épaviste Service Card */}
      <Link href="/epaviste" className="group">
        <div className="h-full flex flex-col">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-6">
            <Photo name="pavillon" sizes="(max-width: 767px) 100vw, 564px" className="transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div>

            <h3 className="text-2xl font-bold text-brand-navy mb-3 tracking-tight">
              Enlèvement d&apos;Épave
            </h3>

            <p className="text-neutral-600 mb-5 leading-relaxed">
              Service 100% gratuit pour tous véhicules. Intervention rapide sous 24h et remise immédiate du certificat de destruction.
            </p>

            <ul className="space-y-2.5 mb-6">
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-red flex-shrink-0" />
                <span>100% Gratuit &amp; Agréé VHU</span>
              </li>
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-red flex-shrink-0" />
                <span>Tous véhicules acceptés</span>
              </li>
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-red flex-shrink-0" />
                <span>Démarches administratives incluses</span>
              </li>
            </ul>

            <div className="flex items-center gap-2 text-brand-navy font-bold underline decoration-2 decoration-brand-red underline-offset-[6px]">
              En savoir plus
              <ArrowRight size={16} weight="bold" />
            </div>
          </div>
        </div>
      </Link>

      {/* Rachat Service Card */}
      <Link href="/rachat-voiture" className="group">
        <div className="h-full flex flex-col">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-6">
            <Photo name="cles" sizes="(max-width: 767px) 100vw, 564px" className="transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div>

            <h3 className="text-2xl font-bold text-brand-navy mb-3 tracking-tight">
              Rachat Cash
            </h3>

            <p className="text-neutral-600 mb-5 leading-relaxed">
              Nous rachetons votre véhicule au meilleur prix, qu&apos;il soit roulant, en panne ou accidenté. Paiement immédiat.
            </p>

            <ul className="space-y-2.5 mb-6">
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-gold flex-shrink-0" />
                <span>Paiement Cash / Virement</span>
              </li>
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-gold flex-shrink-0" />
                <span>Estimation en ligne gratuite</span>
              </li>
              <li className="flex items-center gap-3 text-neutral-700 text-sm">
                <CheckCircle size={18} weight="fill" className="text-brand-gold flex-shrink-0" />
                <span>Reprise immédiate</span>
              </li>
            </ul>

            <div className="flex items-center gap-2 text-brand-navy font-bold underline decoration-2 decoration-brand-gold underline-offset-[6px]">
              Estimer mon véhicule
              <ArrowRight size={16} weight="bold" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
