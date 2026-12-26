'use client';

import { WhatsappLogo } from '@phosphor-icons/react';
import { whatsappUrl, WHATSAPP_DEFAULT_MESSAGE } from '@/lib/whatsapp';

const FloatingWhatsApp = () => {
  return (
    <a
      href={whatsappUrl(WHATSAPP_DEFAULT_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      className="hidden lg:block fixed bottom-6 right-6 z-40 group"
      aria-label="Contactez-nous sur WhatsApp"
    >
      <div className="relative">
        <div className="relative w-14 h-14 bg-brand-navy ring-2 ring-white rounded-full shadow-lg shadow-brand-navy/25 flex items-center justify-center transition-all duration-300">
          <WhatsappLogo size={28} weight="fill" className="text-whatsapp" />
        </div>
        <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-brand-navy text-white px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg">
          WhatsApp
        </div>
      </div>
    </a>
  );
};

export default FloatingWhatsApp;
