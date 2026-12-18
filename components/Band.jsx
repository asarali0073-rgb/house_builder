'use client';
import { useEffect, useRef } from 'react';
import { IMG, H } from '@/lib/assets';

const clamp = (v) => Math.min(Math.max(v, 0), 1);

export default function Band() {
  const sec = useRef(null);
  const img = useRef(null);
  const wash = useRef(null);

  useEffect(() => {
    const f = () => {
      const r = sec.current.getBoundingClientRect();
      img.current.style.transform = `translate3d(0, ${r.top * 0.05}px, 0)`;
      wash.current.style.opacity =
        0.55 * (1 - clamp((innerHeight - r.top) / (innerHeight * 0.75)));
    };
    f();
    addEventListener('scroll', f, { passive: true });
    addEventListener('resize', f);
    return () => {
      removeEventListener('scroll', f);
      removeEventListener('resize', f);
    };
  }, []);

  return (
    <section id="band" ref={sec}>
      <div
        className="bandImg"
        ref={img}
        style={{ backgroundImage: `url(${H(IMG.band, 2560)})` }}
      />
      <div className="bandShade" />
      <div className="bandWash" ref={wash} />
      <h2 className="bandH rv">
        <span className="ln"><span>Cliff House</span></span>
        <span className="ln"><span>Built for a higher life</span></span>
      </h2>
      <div className="bandStat fadeup">
        <b>140+</b>
        <span>Homes completed</span>
      </div>
    </section>
  );
}
