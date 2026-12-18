'use client';

import { useState } from 'react';
import { FAQS } from '@/lib/data';
import BandHeader from './BandHeader';

export default function FaqList() {
  const [open, setOpen] = useState(0);
  return (
    <main className="faqPage">
      <BandHeader />
      <section className="faqList">
        {FAQS.map(([question, answer], i) => {
          const isOpen = open === i;
          return (
            <div className="faqItem" key={question}>
              <button aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                <span>{question}</span><span aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              <div className={isOpen ? 'faqAnswer open' : 'faqAnswer'}>{answer}</div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
