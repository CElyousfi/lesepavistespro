'use client';

import { useState, useEffect } from 'react';
import { Phone, WhatsappLogo } from '@phosphor-icons/react';
import { trackCallClick, trackWhatsAppClick } from '@/lib/analytics';
import { isAdsTraffic } from '@/lib/trafficSource';
import ConversionForm from '@/components/ConversionForm';
import { whatsappUrl } from '@/lib/whatsapp';

interface QuickContactProps {
  service?: 'epaviste' | 'rachat';
  location?: string;
  className?: string;
  cityName?: string;
  departmentName?: string;
}

export default function QuickContact({ service = 'epaviste', location, className = '', cityName, departmentName }: QuickContactProps) {
  // Ads traffic is detected from the URL/referrer, which only exist in the
  // browser. The value MUST start false so the server-rendered HTML and the
  // first client render agree, then update after mount — the deliberate extra
  // render this costs is the price of a hydration-safe read, which is why the
  // set-state-in-effect rule is waived here specifically.
  const [isFromAds, setIsFromAds] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe client-only read, see above
    setIsFromAds(isAdsTraffic());
  }, []);

  const whatsappMessage = location 
    ? `Bonjour, je souhaite ${service === 'epaviste' ? "un devis pour l'enlèvement d'une épave" : "vendre ma voiture"} à ${location}`
    : `Bonjour, je souhaite ${service === 'epaviste' ? "un devis pour l'enlèvement d'une épave" : "vendre ma voiture"}`;

  
  const handleCallClick = () => {
    trackCallClick(location || service);
  };
  
  const handleWhatsAppClick = () => {
    trackWhatsAppClick(location || service);
  };

  // Deterministic micro-copy based on service type
  const reassuranceCopy = service === 'epaviste' 
    ? 'Enlèvement gratuit – aucune avance'
    : 'Paiement cash – sans frais';

  return (
    <div className={`${className}`}>
      {/* Ads-specific phone priority micro-copy */}
      {isFromAds && (
        <p className="text-sm text-center text-brand-red font-semibold mb-3 flex items-center justify-center gap-2">
          <Phone size={16} weight="bold" />
          Appel recommandé – intervention rapide
        </p>
      )}
      
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <ConversionForm
          trigger="button"
          defaultService={service}
          buttonText={service === 'epaviste' ? 'Demander un Enlèvement' : 'Estimer ma Voiture'}
          pageType="city"
          cityName={cityName}
          departmentName={departmentName}
          className="w-full sm:w-auto sm:min-w-[280px]"
        />
        <a 
          href="tel:+33602427345"
          onClick={handleCallClick}
          className={`inline-flex items-center justify-center gap-3 px-6 py-4 bg-brand-navy/5 hover:bg-brand-navy/10 border border-neutral-200 text-brand-navy rounded-xl font-semibold transition-all ${isFromAds ? 'ring-2 ring-offset-2 ring-brand-red' : ''}`}
        >
          <Phone size={20} weight="bold" />
          <span>06 02 42 73 45</span>
        </a>
        <a 
          href={whatsappUrl(whatsappMessage)}
          onClick={handleWhatsAppClick}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-3 px-6 py-4 bg-whatsapp text-brand-navy rounded-xl font-semibold transition-all hover:bg-whatsapp-hover ${isFromAds ? 'opacity-75' : ''}`}
        >
          <WhatsappLogo size={20} weight="fill" />
          <span className="hidden sm:inline">WhatsApp</span>
          <span className="sm:hidden">Message</span>
        </a>
      </div>
      <p className="text-xs text-center text-neutral-500 mt-3">
        {reassuranceCopy} • Documents gérés pour vous
      </p>
    </div>
  );
}
