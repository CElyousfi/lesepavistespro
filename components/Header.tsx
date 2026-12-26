'use client';

import { useEffect, useState } from 'react';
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
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The page behind the open phone menu does not scroll.
  useEffect(() => {
    document.documentElement.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [isMenuOpen]);

  return (
    <>
      <header data-nosnippet className={`site-header fixed top-0 left-0 right-0 z-50 ${stuck ? 'is-stuck' : ''}`}>
        <div className="hm-wrap">
          <div className="bar">
            <Link href="/" className="brand">
              <Image src="/logo.png" alt="Les Épavistes Pro" width={88} height={88} />
              <span>
                LesEpavistes<span className="text-brand-red">pro</span>
              </span>
            </Link>

            <nav className="site-nav">
              <Link href="/epaviste" className="site-nav__link">
                Enlèvement
              </Link>
              <Link href="/rachat-voiture" className="site-nav__link">
                Rachat
              </Link>
              {/* Île-de-France dropdown — CSS hover/focus, links are in the HTML */}
              <div className="relative group">
                <Link href="/epaviste/ile-de-france" className="site-nav__link" aria-haspopup="true">
                  Île-de-France <CaretDown size={13} weight="bold" />
                </Link>
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 hidden group-hover:block group-focus-within:block z-50">
                  <div className="site-drop">
                    <div className="site-drop__head">
                      <Link href="/epaviste/ile-de-france">Épaviste Île-de-France</Link>
                      <Link href="/rachat-voiture/ile-de-france">Rachat voiture Île-de-France</Link>
                    </div>
                    <ul>
                      {IDF_NAV_DEPARTMENTS.map((d) => (
                        <li key={d.slug}>
                          <Link href={`/epaviste/${d.slug}`}>
                            {d.name} ({d.code})
                          </Link>
                          <Link href={`/rachat-voiture/${d.slug}`}>
                            rachat
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {/* S3.3: the Paris hub gets its own top-level entry on every page */}
              <Link href="/epaviste/paris-75" title="Épaviste Paris" className="site-nav__link">
                Paris
              </Link>
              <Link href="/blog" className="site-nav__link">
                Conseils
              </Link>
              <Link href="/faq" className="site-nav__link">
                FAQ
              </Link>
            </nav>

            <div className="site-header__cta">
              <a href="tel:+33602427345" onClick={() => trackCallClick('header')} className="hidden xl:inline hover:text-brand-red">
                06 02 42 73 45
              </a>
              <Button
                variant="primary"
                size="sm"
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

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden w-12 h-12 -mr-2 inline-flex items-center justify-center text-brand-navy"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {isMenuOpen ? <X size={28} /> : <List size={28} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Service Menu */}
      <MobileServiceMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* Sticky Mobile CTAs */}
      <div data-nosnippet className="call-bar lg:hidden fixed bottom-0 left-0 right-0 z-[70]">
        <div>
          <a
            href="tel:+33602427345"
            onClick={() => trackCallClick('mobile_sticky')}
            className="bg-brand-red text-white"
          >
            <Phone size={20} weight="bold" />
            <span>Appeler</span>
          </a>

          <a
            href={whatsappUrl("Bonjour, je souhaite obtenir un devis pour l'enlèvement d'une épave. Pouvez-vous me rappeler ?")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('mobile_sticky')}
            className="border-2 border-brand-navy text-brand-navy"
          >
            <WhatsappLogo size={22} weight="fill" className="text-whatsapp" />
            <span>WhatsApp</span>
          </a>

          <button
            onClick={() => {
              setIsMenuOpen(false);
              trackStickyDevisClick();
              const formSection = document.querySelector('section:has(form)');
              if (formSection) {
                formSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="border-2 border-brand-navy text-brand-navy"
          >
            <EnvelopeSimple size={20} weight="bold" />
            <span>Devis</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Header;