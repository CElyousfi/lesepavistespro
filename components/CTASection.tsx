import Image from 'next/image';
import { Phone, WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import { whatsappUrl } from '@/lib/whatsapp';

const CTASection = () => (
  <section className="hm-close hm-close--long">
    <div className="hm-wrap">
      <h2>
        Besoin d&apos;un enlèvement<br /><span>urgent ?</span>
      </h2>
      <div className="hm-close__copy">
        <p>
          Nos épavistes agréés interviennent 7j/7 partout en France.
          Service 100% gratuit et conforme à la loi.
        </p>
        <div className="hm-actions">
          <a href="tel:+33602427345" className="hm-btn hm-btn--white">
            <Phone size={20} weight="bold" />
            06 02 42 73 45
          </a>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="hm-btn hm-btn--wa">
            <WhatsappLogo size={22} weight="fill" />
            WhatsApp
          </a>
        </div>
        <div className="hm-close__facts">
          <span>Intervention 24/7</span>{' '}
          <span>Agrément VHU</span>{' '}
          <span>Certificat immédiat</span>
        </div>
      </div>
    </div>
    <div className="hm-close__truck" aria-hidden="true">
      <Image src="/photos/depanneuse-arriere.webp" alt="" width={1900} height={1067} sizes="(max-width: 1023px) 95vw, 56vw" />
    </div>
  </section>
);

export default CTASection;
