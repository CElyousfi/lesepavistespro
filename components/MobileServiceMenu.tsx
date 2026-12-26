'use client';

import Link from 'next/link';
import { X, Phone, WhatsappLogo } from '@phosphor-icons/react';
import { whatsappUrl } from '@/lib/whatsapp';
import { IDF_NAV_DEPARTMENTS } from './IdfNav';

interface MobileServiceMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileServiceMenu({ isOpen, onClose }: MobileServiceMenuProps) {
  if (!isOpen) return null;

  return (
    <div data-nosnippet className="menu lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="menu__top">
        <span>Menu</span>
        <button onClick={onClose} aria-label="Fermer le menu">
          <X size={28} />
        </button>
      </div>

      <div className="menu__links">
        {[
          { href: '/', label: 'Accueil' },
          { href: '/epaviste', label: 'Enlèvement' },
          { href: '/rachat-voiture', label: 'Rachat' },
          { href: '/epaviste/ile-de-france', label: 'Épaviste Île-de-France' },
          { href: '/rachat-voiture/ile-de-france', label: 'Rachat voiture Île-de-France' },
          { href: '/epaviste/paris-75', label: 'Épaviste Paris' },
          { href: '/blog', label: 'Conseils' },
          { href: '/faq', label: 'FAQ' },
          { href: '/contact', label: 'Contact' },
        ].map((link) => (
          <Link key={link.href} href={link.href} onClick={onClose}>
            {link.label}
          </Link>
        ))}
      </div>

      <p className="menu__label">Île-de-France</p>
      <ul className="menu__depts">
        {IDF_NAV_DEPARTMENTS.map((d) => (
          <li key={d.slug}>
            <Link href={`/epaviste/${d.slug}`} onClick={onClose}>
              {d.name} ({d.code})
            </Link>
            <Link href={`/rachat-voiture/${d.slug}`} onClick={onClose}>
              rachat
            </Link>
          </li>
        ))}
      </ul>

      <p className="menu__label">Services</p>
      <div className="menu__services">
        <Link href="/epaviste" onClick={onClose}>
          <h3>Enlèvement d&apos;Épave</h3>
          <p>100% gratuit</p>
          <div className="menu__tags">
            <span>Gratuit</span>
            <span>24-48h</span>
            <span>Agréé VHU</span>
          </div>
        </Link>
        <Link href="/rachat-voiture" onClick={onClose}>
          <h3>Rachat de Voiture</h3>
          <p>Paiement cash</p>
          <div className="menu__tags">
            <span>Cash</span>
            <span>Meilleur prix</span>
          </div>
        </Link>
      </div>

      <div className="menu__contact">
        <a href="tel:+33602427345">
          <Phone size={26} weight="bold" className="text-brand-red" />
          <span>
            Appelez-nous
            <strong>06 02 42 73 45</strong>
          </span>
        </a>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
          <WhatsappLogo size={28} weight="fill" className="text-whatsapp" />
          <span>
            WhatsApp
            <strong>Réponse rapide</strong>
          </span>
        </a>
      </div>

      <p className="menu__foot">Disponible 7j/7 &middot; Partout en France</p>
    </div>
  );
}
