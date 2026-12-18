'use client';
import { useEffect, useRef } from 'react';
import { BUILD, IMG, H } from '@/lib/assets';

const T_BUILD = 6.0;
const T_END = 8.6;
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

function Chars({ text }) {
  return text.split('').map((c, i) => (
    <span className="ch" style={{ '--i': i }} key={i}>
      {c === ' ' ? '\u00A0' : c}
    </span>
  ));
}

export default function Hero() {
  const sec = useRef(null);
  const vid = useRef(null);
  const copyA = useRef(null);
  const copyB = useRef(null);
  const scrim = useRef(null);

  useEffect(() => {
    const v = vid.current;
    let tShow = 0;
    let last = performance.now();
    let raf;
    let ready = false;
    let introDone = false;

    const onReady = () => {
      ready = true;
      v.style.opacity = 1;
    };
    v.addEventListener('loadeddata', onReady);
    const introT = setTimeout(() => {
      introDone = true;
    }, 900);

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!sec.current) return;

      const el = sec.current;
      const range = el.offsetHeight - innerHeight;
      const raw = clamp(-el.getBoundingClientRect().top / range);
      const heroP = clamp(raw / 0.82);

      // Construction (0–6s), then travel/growth (6–8.6s)
      const tTarget =
        heroP < 0.42
          ? (T_BUILD * heroP) / 0.42
          : T_BUILD + ((T_END - T_BUILD) * (heroP - 0.42)) / 0.58;

      // Damped scrub with a speed cap
      if (ready) {
        const goal = Math.min(tTarget, v.duration || T_END);
        const step = (goal - tShow) * (1 - Math.exp(-9 * dt));
        tShow += clamp(step, -4 * dt, 4 * dt);
        if (Math.abs(goal - tShow) < 0.002) tShow = goal;
        if (!v.seeking && Math.abs(v.currentTime - tShow) > 0.03) {
          v.currentTime = tShow;
        }
      }

      // Copy A: fades and blurs out as the villa grows
      const a = 1 - clamp((heroP - 0.47) / 0.09);
      copyA.current.style.opacity = a;
      copyA.current.style.filter = `blur(${(1 - a) * 6}px)`;
      copyA.current.classList.toggle('aIn', introDone && heroP < 0.44);

      // Copy B fades in once the house is finished
      copyB.current.classList.toggle('on', heroP > 0.58);

      // Left scrim fades once the build is done
      scrim.current.style.opacity = 1 - clamp((tShow - 1.2) / 2);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(introT);
      v.removeEventListener('loadeddata', onReady);
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={sec}>
      <div className="stick">
        <div className="media">
          <img src={H(IMG.plate, 2560)} alt="Cliff House construction sketch" />
          <video ref={vid} src={BUILD} muted playsInline preload="auto" />
        </div>
        <div className="scrimL" ref={scrim} />
        <div className="scrim" />

        <div className="copy copyA" ref={copyA}>
          <p className="fadeup">
            Custom homes, built for coastal living. Timeless design, natural
            materials, and a commitment to lasting quality.
          </p>
          <h1>
            <span className="l l1"><Chars text="Walls of stone" /></span>
            <span className="l l2"><Chars text="and open sea —" /></span>
          </h1>
        </div>

        <div className="copy copyB" ref={copyB}>
          <p className="fadeup">
            From first survey to final handover, one team builds your home on
            the cliff edge and stands behind it for decades.
          </p>
          <h1>
            <span className="l l1"><Chars text="— and a home" /></span>
            <span className="l l2"><Chars text="that's built to stay." /></span>
          </h1>
          <div className="cta fadeup">
            <a className="btnInk" href="#band">Request a quote</a>
            <a className="linkGrey" href="#gallery">See our work</a>
          </div>
        </div>
      </div>
    </section>
  );
}
