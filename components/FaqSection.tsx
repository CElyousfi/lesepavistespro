'use client';

import { fr } from '@/lib/typo';
import { useState } from 'react';
import { CaretDown, Phone, WhatsappLogo } from '@phosphor-icons/react';
import { whatsappUrl } from '@/lib/whatsapp';
import type { FaqItem } from '@/lib/faq';

/** Layout shared by the generic FAQ and the Île-de-France FAQ. */
export default function FaqSection({ kicker, intro, items }: { kicker: string; intro: string; items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-white py-24">
      <div className="hm-wrap faq">
        <div className="faq__head">
          <span className="faq__kicker">{kicker}</span>
          <h2>Questions fréquentes</h2>
          <p>{intro}</p>
          <div className="faq__contact">
            <a href="tel:+33602427345">
              <Phone size={26} weight="bold" className="text-brand-red" />
              <span>
                <small>Une question ?</small>
                <span>06 02 42 73 45</span>
              </span>
            </a>
            <a href={whatsappUrl('Bonjour, je souhaite un devis')} target="_blank" rel="noopener noreferrer">
              <WhatsappLogo size={28} weight="fill" className="text-whatsapp" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="faq__list">
          {items.map((item, i) => (
            <div key={i} className={`faq__item ${openIndex === i ? 'is-open' : ''}`}>
              <button onClick={() => setOpenIndex(openIndex === i ? null : i)} aria-expanded={openIndex === i}>
                <h3>{fr(item.question)}</h3>
                <span className="faq__sign"><CaretDown size={16} weight="bold" /></span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${openIndex === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="answer">{fr(item.answer)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
