import FaqSection from './FaqSection';
import { type FaqItem } from '@/lib/faq';

interface IdfFaqProps {
  faqItems?: FaqItem[];
  service: 'epaviste' | 'rachat';
}

export default function IdfFaq({ faqItems = [], service }: IdfFaqProps) {
  if (faqItems.length === 0) return null;

  return (
    <FaqSection
      kicker="FAQ Île-de-France"
      intro={`Tout ce que vous devez savoir sur ${service === 'epaviste' ? "l'enlèvement d'épave" : 'le rachat de véhicule'} en Île-de-France. Une question spécifique ? Nos experts sont là pour vous répondre.`}
      items={faqItems}
    />
  );
}
