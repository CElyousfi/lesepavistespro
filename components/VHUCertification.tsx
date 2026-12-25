'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Certificate, Recycle, ArrowRight } from '@phosphor-icons/react';
import { Photo } from './Photo';

const VHUCertification = () => {
  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          <div className="relative aspect-[16/10] lg:aspect-[4/5] rounded-2xl overflow-hidden lg:sticky lg:top-28" aria-hidden="true">
            <Photo name="vhu" sizes="(max-width: 1023px) 100vw, 1200px" />
          </div>
          <div>
            <div className="section-head max-w-3xl mb-16">
              <span className="inline-block text-brand-red text-sm font-semibold mb-4">
                Certification
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-brand-navy mb-4 tracking-tight">
                Centre VHU agréé préfecture
              </h2>
              <p className="text-lg text-neutral-600 leading-relaxed">
                Votre véhicule est traité dans le strict respect de la réglementation environnementale par notre centre partenaire agréé.
              </p>
            </div>

          {/* Badge + Agrément - Centered hero card */}
            <div className="py-6 border-y border-neutral-200 mb-2">
              <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
                <div className="relative w-[150px] h-[83px] shrink-0">
                  <Image
                    src="/images/centre-vhu-agree.webp"
                    alt="Centre VHU Agréé - Partenaire avec centre VHU agréé N° PR9500003D"
                    fill
                    sizes="180px"
                    className="rounded-xl object-cover"
                  />
                </div>
                <div className="">
                  <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-2">Partenaire avec centre VHU agréé</h3>
                  <p className="text-neutral-600 text-sm mb-4 leading-relaxed max-w-md">
                    Destruction légale et écologique de votre véhicule hors d&apos;usage dans un centre agréé par la préfecture.
                  </p>
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-navy text-white text-sm font-bold">
                    <Certificate size={18} weight="fill" />
                    N° d&apos;agrément : PR9500003D
                  </div>
                </div>
              </div>
            </div>

          {/* 3 Trust Points - Horizontal grid */}
          <div className="divide-y divide-neutral-200">
              <div className="grid grid-cols-[2.25rem_1fr] py-5">
                <div className="icon-bare flex row-span-2 !items-start pt-0.5">
                  <ShieldCheck size={22} weight="fill" className="text-brand-red" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-1">Agrément préfectoral officiel</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Notre centre partenaire dispose de l&apos;agrément VHU délivré par la préfecture, garantissant un traitement légal et conforme.
                </p>
              </div>
              <div className="grid grid-cols-[2.25rem_1fr] py-5">
                <div className="icon-bare flex row-span-2 !items-start pt-0.5">
                  <Recycle size={22} weight="fill" className="text-brand-red" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-1">Recyclage écologique 95%</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Dépollution complète, extraction des déchets dangereux et recyclage de 95% de la masse du véhicule.
                </p>
              </div>
              <div className="grid grid-cols-[2.25rem_1fr] py-5">
                <div className="icon-bare flex row-span-2 !items-start pt-0.5">
                  <Certificate size={22} weight="fill" className="text-brand-red" />
                </div>
                <h3 className="text-lg font-bold text-brand-navy mb-1">Certificat de destruction</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Certificat Cerfa n°14365*01 remis sous 15 jours. Annulation de l&apos;immatriculation dans le SIV.
                </p>
              </div>
          </div>

          {/* CTA */}
            <div className="mt-6">
              <Link
                href="/conformite-vhu"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red hover:text-brand-navy transition-colors"
              >
                En savoir plus sur la conformité VHU
                <ArrowRight size={16} weight="bold" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default VHUCertification;
