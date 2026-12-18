'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';

export default function Providers() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const reset = () => window.scrollTo(0, 0);
    window.addEventListener('beforeunload', reset);

    // Scroll-reveal observer (sections only; hero handles its own copy)
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.25 }
    );
    document
      .querySelectorAll('.rv, section:not(#hero) .fadeup')
      .forEach((el) => io.observe(el));

    // Smooth scroll (skipped for reduced motion)
    let lenis = null;
    let raf;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
      const loop = (t) => {
        lenis.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener('beforeunload', reset);
      io.disconnect();
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);

  return null;
}
