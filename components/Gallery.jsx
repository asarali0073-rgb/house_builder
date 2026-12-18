'use client';
import { useEffect, useRef, useState } from 'react';
import { IMG, H, PROJECTS } from '@/lib/assets';
import SheetCell from './SheetCell';

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export default function Gallery() {
  const sec = useRef(null);
  const prog = useRef(null);
  const slides = useRef([]);
  const cards = useRef([]);
  const texts = useRef([]);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const gSrc = H(IMG.gallery, 1600);

  useEffect(() => {
    const section = sec.current;
    if (!section) return;
    const frame = () => {
      if (sec.current !== section || !section.isConnected) return;
      const mobile = innerWidth <= 820;
      const pitch = innerWidth * (mobile ? 1 : 0.8);
      const travel = pitch * 3;

      section.style.height =
        innerHeight + travel * (mobile ? 1.1 : 1) + 'px';

      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - innerHeight;
      const p = clamp(-rect.top / total, 0, 1);
      const x = -p * travel;

      const rest = innerWidth * (mobile ? 0.5 : 0.63);

      slides.current.forEach((el, i) => {
        if (!el) return;
        const sx = i * pitch + x;
        el.style.transform = `translate3d(${sx}px,0,0)`;

        // Card turn: angled as it arrives, flat at rest, hard turn as it leaves
        const card = cards.current[i];
        if (card) {
          const cardCenter = sx + (innerWidth * 0.8 * 0.55) - (innerWidth * 0.05);
          const d = (cardCenter - rest) / innerWidth;
          const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
          card.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
          card.style.transform = `perspective(${innerWidth * 0.9}px) rotateY(${rot}deg)`;
        }

        if (texts.current[i]) {
          texts.current[i].style.opacity = clamp(
            1 - Math.abs(sx / pitch) * 1.1,
            0.12,
            1
          );
        }
      });

      if (prog.current) prog.current.style.width = p * 100 + '%';

      const idx = clamp(Math.round(p * 3), 0, 3);
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }
    };

    frame();
    addEventListener('scroll', frame, { passive: true });
    addEventListener('resize', frame);
    return () => {
      removeEventListener('scroll', frame);
      removeEventListener('resize', frame);
    };
  }, []);

  const goTo = (i) => {
    if (!sec.current) return;
    const total = sec.current.offsetHeight - innerHeight;
    const top = sec.current.offsetTop + (i / 3) * total;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section id="gallery" className="gallery" ref={sec}>
      <div className="gStick">
        <div className="track">
          {PROJECTS.map((p, i) => (
            <div
              className="slide"
              key={p.t.join('')}
              ref={(el) => (slides.current[i] = el)}
            >
              <div className="txt" ref={(el) => (texts.current[i] = el)}>
                <div className="eyebrow">Project 0{i + 1} / 04</div>
                <h3 style={{ opacity: active === i ? 1 : 0.6 }}>
                  {p.t.join(' ')}
                </h3>
                <hr />
                <div className="eyebrow">Project value</div>
                <div className="val">{'€' + p.v.toLocaleString('en-US')}</div>
                <p>{p.txt}</p>
                <a className="more eyebrow" href="#gallery">
                  View project →
                </a>
              </div>

              <div className="card" ref={(el) => (cards.current[i] = el)}>
                <SheetCell
                  className="fill"
                  src={gSrc}
                  col={p.cell[0]}
                  row={p.cell[1]}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          className="arrow prev"
          aria-label="Previous project"
          onClick={() => goTo(Math.max(active - 1, 0))}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12.5 4 6.5 10l6 6" />
          </svg>
        </button>
        <button
          className="arrow next"
          aria-label="Next project"
          onClick={() => goTo(Math.min(active + 1, 3))}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M7.5 4l6 6-6 6" />
          </svg>
        </button>

        <div className="prog">
          <i ref={prog} />
        </div>
      </div>
    </section>
  );
}
