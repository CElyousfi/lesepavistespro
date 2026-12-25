'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { List, X, Phone, WhatsappLogo, EnvelopeSimple, CaretDown } from '@phosphor-icons/react';
import Button from './Button';
import { trackCallClick, trackWhatsAppClick, trackStickyDevisClick } from '@/lib/analytics';
import MobileServiceMenu from './MobileServiceMenu';
import { whatsappUrl } from '@/lib/whatsapp';
import { IDF_NAV_DEPARTMENTS } from './IdfNav';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <header data-nosnippet className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-neutral-200">
        <div className="container mx-auto px-4">
          <div className="relative mx-auto max-w-6xl h-16 lg:h-[4.5rem] flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <Image src="/logo.png" alt="Les Épavistes Pro" width={64} height={64} className="w-14 h-14 lg:w-16 lg:h-16 -ml-2.5 -mr-2" />
              <span className="font-bold text-lg text-brand-navy [font-stretch:112%]">
                LesEpavistes<span className="text-brand-red">pro</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              <Link href="/epaviste" className="px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red">
                Enlèvement
              </Link>
              <Link href="/rachat-voiture" className="px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red">
                Rachat
              </Link>
              {/* Île-de-France dropdown — CSS hover/focus, links are in the HTML */}
              <div className="relative group">
                <Link
                  href="/epaviste/ile-de-france"
                  className="inline-flex items-center gap-1 px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red"
                  aria-haspopup="true"
                >
                  Île-de-France <CaretDown size={12} weight="bold" />
                </Link>
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 hidden group-hover:block group-focus-within:block z-50">
                  <div className="w-[36rem] bg-white rounded-2xl border border-neutral-200 shadow-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <Link href="/epaviste/ile-de-france" className="text-sm font-semibold text-brand-red hover:underline">Épaviste Île-de-France</Link>
                      <Link href="/rachat-voiture/ile-de-france" className="text-sm font-semibold text-brand-gold hover:underline">Rachat voiture Île-de-France</Link>
                    </div>
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5">
                      {IDF_NAV_DEPARTMENTS.map((d) => (
                        <li key={d.slug} className="flex items-center justify-between text-sm">
                          <Link href={`/epaviste/${d.slug}`} className="text-brand-navy hover:text-brand-red font-medium">
                            {d.name} ({d.code})
                          </Link>
                          <Link href={`/rachat-voiture/${d.slug}`} className="text-xs text-neutral-500 hover:text-brand-gold">
                            rachat
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {/* S3.3: the Paris hub gets its own top-level entry on every page */}
              <Link href="/epaviste/paris-75" title="Épaviste Paris" className="px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red">
                Paris
              </Link>
              <Link href="/blog" className="px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red">
                Conseils
              </Link>
              <Link href="/faq" className="px-2 xl:px-3 py-2 whitespace-nowrap text-[0.9375rem] font-medium text-brand-navy hover:text-brand-red">
                FAQ
              </Link>
            </nav>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              <a href="tel:+33602427345" onClick={() => trackCallClick('header')} className="hidden xl:inline text-[0.9375rem] font-bold text-brand-navy hover:text-brand-red whitespace-nowrap">
                06 02 42 73 45
              </a>
              <Button
                variant="primary"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => {
                  const formSection = document.querySelector('section:has(form)');
                  if (formSection) {
                    formSection.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    window.location.href = '/contact';
                  }
                }}
              >
                Devis Gratuit
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden w-11 h-11 -mr-2 inline-flex items-center justify-center text-brand-navy"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {isMenuOpen ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Service Menu */}
      <MobileServiceMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* Sticky Mobile CTAs */}
      <div data-nosnippet className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] z-50">
        <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto">
          <a
            href="tel:+33602427345"
            onClick={() => trackCallClick('mobile_sticky')}
            className="flex items-center justify-center gap-2 min-h-12 bg-brand-red text-white px-2 rounded-xl font-semibold hover:bg-brand-red/90 transition-colors"
          >
            <Phone size={20} weight="bold" />
            <span className="text-sm">Appeler</span>
          </a>

          <a
            href={whatsappUrl("Bonjour, je souhaite obtenir un devis pour l'enlèvement d'une épave. Pouvez-vous me rappeler ?")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('mobile_sticky')}
            className="flex items-center justify-center gap-2 min-h-12 bg-whatsapp text-brand-navy px-2 rounded-xl font-semibold hover:bg-whatsapp-hover transition-colors"
          >
            <WhatsappLogo size={20} weight="fill" />
            <span className="text-sm">WhatsApp</span>
          </a>

          <button
            onClick={() => {
              trackStickyDevisClick();
              const formSection = document.querySelector('section:has(form)');
              if (formSection) {
                formSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="flex items-center justify-center gap-2 min-h-12 bg-brand-navy/5 text-brand-navy px-2 rounded-xl font-semibold hover:bg-brand-navy/10 transition-colors border border-neutral-200"
          >
            <EnvelopeSimple size={20} weight="bold" />
            <span className="text-sm">Devis</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Header;