import FaqSection from './FaqSection';
import { genericFaqItems, type FaqItem } from '@/lib/faq';

interface FAQProps {
  /**
   * Questions to render. The page that renders them is also responsible for
   * emitting the matching FAQPage node (lib/faq.ts buildFaqPage) — a FAQPage
   * may only contain questions that are visible on the page, and a page may
   * carry at most one.
   */
  items?: FaqItem[];
}

const FAQ = ({ items }: FAQProps) => (
  <FaqSection
    kicker="Support"
    intro="Tout ce que vous devez savoir sur l'enlèvement d'épave gratuit. Une question spécifique ? Nos experts sont là pour vous répondre."
    items={items && items.length > 0 ? items : genericFaqItems}
  />
);

export default FAQ;
