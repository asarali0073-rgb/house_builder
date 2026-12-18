'use client';

import { useEffect, useRef } from 'react';
import { H, IMG } from '@/lib/assets';

export default function BandHeader() {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const frame = () => {
      const rect = sectionRef.current.getBoundingClientRect();
      imageRef.current.style.transform = `translate3d(0, ${rect.top * 0.05}px, 0)`;
    };
    frame();
    addEventListener('scroll', frame, { passive: true });
    addEventListener('resize', frame);
    return () => {
      removeEventListener('scroll', frame);
      removeEventListener('resize', frame);
    };
  }, []);

  return (
    <section className="faqBand" ref={sectionRef}>
      <div ref={imageRef} className="bandImg" style={{ backgroundImage: `url(${H(IMG.band, 2560)})` }} />
      <div className="bandShade" />
      <div className="bandWash" />
      <h1>Questions,<br />answered.</h1>
    </section>
  );
}
