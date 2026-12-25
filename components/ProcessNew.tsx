'use client';

import { useState } from 'react';
import { Phone, Truck, FileText, CurrencyEur } from '@phosphor-icons/react';
import { Photo, type PhotoName } from './Photo';

const STEP_PHOTOS: PhotoName[] = ['appel', 'pavillon', 'vhu', 'cles'];

const steps = [
  {
    icon: Phone,
    number: '01',
    title: 'Prise de contact',
    description: 'Contactez-nous par téléphone au 06 02 42 73 45 ou via notre formulaire. Nous vous proposons un rendez-vous selon vos disponibilités. Devis gratuit et sans engagement.',
  },
  {
    icon: Truck,
    number: '02',
    title: 'Enlèvement de l\'épave',
    description: 'Nos épavistes professionnels se déplacent avec une dépanneuse. Nous récupérons votre véhicule gratuitement, même en sous-sol. Nous prenons en charge tous les documents nécessaires.',
  },
  {
    icon: FileText,
    number: '03',
    title: 'Certificat de destruction',
    description: 'Votre véhicule est acheminé vers notre centre VHU agréé préfecture. Dépollution complète et recyclage aux normes européennes. Certificat de destruction délivré sous 15 jours.',
  },
  {
    icon: CurrencyEur,
    number: '04',
    title: 'Paiement immédiat',
    description: 'Si rachat de véhicule : paiement immédiat par chèque, espèces ou virement bancaire. Vous n\'avez rien à faire, nous gérons toutes les démarches administratives !',
  },
];

const ProcessNew = () => {
  const [openStep, setOpenStep] = useState<number | null>(0);

  const toggleStep = (index: number) => {
    setOpenStep(openStep === index ? null : index);
  };

  const photoIndex = openStep ?? 0;

  return (
    <section id="comment-ca-marche" className="py-20 md:py-28 bg-brand-navy text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 lg:items-stretch">
          <div className="relative overflow-hidden rounded-2xl aspect-[16/10] lg:aspect-auto lg:order-2 lg:min-h-[34rem]" aria-hidden="true">
            {STEP_PHOTOS.map((name, i) => (
              <div key={name} className={`absolute inset-0 transition-opacity duration-500 ${i === photoIndex ? 'opacity-100' : 'opacity-0'}`}>
                <Photo name={name} sizes="(max-width: 1023px) 100vw, 1080px" />
              </div>
            ))}
          </div>
          <div>
            <div className="mb-8">
              <span className="block text-sm font-semibold text-brand-gold mb-3">Comment ça marche</span>
              <h2 className="text-3xl md:text-5xl font-bold">
                Notre méthodologie
              </h2>
            </div>

            <ul className="border-t border-white/20">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isOpen = openStep === index;

                return (
                  <li key={index} className="border-b border-white/20">
                      <button
                        onClick={() => toggleStep(index)}
                        aria-expanded={isOpen}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className={`w-10 text-lg font-bold tabular-nums ${isOpen ? 'text-brand-gold' : 'text-white/60'}`}>
                            {step.number}
                          </div>
                          <h3 className="text-xl md:text-2xl font-bold text-white">
                            {step.title}
                          </h3>
                        </div>
                        <div className={`flex-shrink-0 ${isOpen ? 'text-brand-gold' : 'text-white/60'}`}>
                          <Icon size={24} weight="bold" />
                        </div>
                      </button>

                      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden">
                          <div className="pb-6 pl-14">
                            <p className="text-white/85 leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessNew;
