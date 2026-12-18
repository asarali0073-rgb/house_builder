'use client';
/* eslint-disable @next/next/no-img-element -- The hero plate uses the specified image proxy. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { H, IMG } from '@/lib/assets';
import LoadReveal from './LoadReveal';
import useBuildClip from './useBuildClip';
import { clamp, isMobile, smoothstep } from './heroMath';

const T_BUILD = 6;
const T_END = 8.6;
const timers = new WeakMap();

function Chars({ text }) {
  return text.split('').map((char, i) => (
    <span className="ch" key={i}>{char === ' ' ? '\u00A0' : char}</span>
  ));
}

function charsIn(block, on, reduced = false) {
  if (!block) return;
  timers.get(block)?.forEach(clearTimeout);
  const pending = [];
  timers.set(block, pending);
  const elements = block.querySelectorAll('.ch, .fadeup');
  elements.forEach((el) => el.classList.remove('in'));
  if (!on) return;
  if (reduced) {
    elements.forEach((el) => el.classList.add('in'));
    return;
  }
  block.querySelectorAll('.l').forEach((line, li) => {
    line.querySelectorAll('.ch').forEach((ch, i) => {
      pending.push(setTimeout(() => ch.classList.add('in'), li * 30 + i * 8));
    });
  });
  block.querySelectorAll('.fadeup').forEach((el, k) => {
    pending.push(setTimeout(() => el.classList.add('in'), 120 + k * 120));
  });
}

export default function Hero() {
  const sectionRef = useRef(null);
  const plateRef = useRef(null);
  const canvasRef = useRef(null);
  const cellsRef = useRef(null);
  const videoRef = useRef(null);
  const copyARef = useRef(null);
  const copyBRef = useRef(null);
  const scrimRef = useRef(null);
  const introDone = useRef(false);
  const restorePending = useRef(false);
  const clip = useBuildClip(canvasRef, videoRef);
  const [debug, setDebug] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const onIntroDone = useCallback(() => { introDone.current = true; }, []);

  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).get('debug') === '1');
  }, []);

  useEffect(() => {
    const key = 'saltline-hero-scroll';
    let restore;
    try {
      const navigation = performance.getEntriesByType('navigation')[0];
      const saved = Number(sessionStorage.getItem(key));
      if (navigation?.type === 'reload' && saved > 0) {
        restorePending.current = true;
        restore = requestAnimationFrame(() => {
          const section = sectionRef.current;
          if (section) {
            const top = section.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: top + Math.min(saved, section.offsetHeight - window.innerHeight), behavior: 'instant' });
          }
          restorePending.current = false;
          sessionStorage.removeItem(key);
        });
      } else sessionStorage.removeItem(key);
    } catch {
      restorePending.current = false;
    }
    function save() {
      try {
        const section = sectionRef.current;
        const rect = section?.getBoundingClientRect();
        const offset = rect ? -rect.top : 0;
        if (section && offset > 0 && offset < section.offsetHeight - window.innerHeight) {
          sessionStorage.setItem(key, String(offset));
        } else sessionStorage.removeItem(key);
      } catch {
        // Scroll restoration is unavailable when storage is disabled.
      }
    }
    window.addEventListener('pagehide', save);
    return () => {
      cancelAnimationFrame(restore);
      window.removeEventListener('pagehide', save);
    };
  }, []);

  useEffect(() => {
    const aBlock = copyARef.current;
    const bBlock = copyBRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let last = performance.now();
    let tShow = 0;
    let initialized = false;
    let aOn = false;
    let bOn = false;
    let lastKey = '';
    let fpsStart = last;
    let frames = 0;

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      try {
        const section = sectionRef.current;
        if (!section || restorePending.current) return;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const range = section.offsetHeight - window.innerHeight;
        const raw = clamp(-rect.top / range);
        const heroP = clamp(raw / 0.82);
        const target = heroP < 0.42
          ? T_BUILD * heroP / 0.42
          : T_BUILD + (T_END - T_BUILD) * (heroP - 0.42) / 0.58;
        const stats = clip.getStats();
        const available = stats.done && stats.avail === 99 ? 99 :
          stats.done ? 99 : Math.max(0, (stats.avail - 2) / 25);
        const goal = Math.min(target, available);
        // A restored scroll position starts at its corresponding frame when available.
        if (!initialized && (target === 0 || available >= target)) {
          tShow = target;
          initialized = true;
        }
        if (initialized) {
          const step = (goal - tShow) * (1 - Math.exp(-9 * dt));
          tShow += clamp(step, -4 * dt, 4 * dt);
          if (Math.abs(goal - tShow) < 0.002) tShow = goal;
        }
        clip.requestWantList(tShow, target);

        const a = 1 - clamp((heroP - 0.47) / 0.09);
        aBlock.style.opacity = a;
        aBlock.style.filter = 'blur(' + (1 - a) * 6 + 'px)';
        const nextA = introDone.current && (heroP < 0.44 || (aOn && heroP <= 0.56));
        if (nextA !== aOn) {
          aOn = nextA;
          charsIn(aBlock, aOn, reduced);
        }
        const nextB = heroP > 0.58;
        bBlock.classList.toggle('on', nextB);
        if (nextB !== bOn) {
          bOn = nextB;
          charsIn(bBlock, bOn, reduced);
        }
        scrimRef.current.style.opacity = 1 - clamp((tShow - 1.2) / 2);

        const travel = isMobile() ? smoothstep(clamp((tShow - 6) / (T_END - 6 - 0.6))) : 0;
        const anchor = isMobile() ? 0.76 - 0.5 * travel : 0.72;
        const f = tShow * 25;
        const key = [Math.floor(f), Math.round((f % 1) * 10),
          Math.round(anchor * 100), window.innerWidth, window.innerHeight].join('/');
        if ((key !== lastKey || stats.path === 'fallback') && initialized) {
          if (clip.drawFrame(tShow, anchor)) {
            lastKey = key;
            if (tShow > 0.02) {
              canvasRef.current.style.opacity = '1';
              plateRef.current.style.visibility = 'hidden';
            }
          }
        }
        if (debug) {
          frames++;
          if (now - fpsStart >= 300) {
            setMetrics({ heroP, target, tShow, ...stats, fps: frames * 1000 / (now - fpsStart) });
            frames = 0;
            fpsStart = now;
          }
        }
      } catch {
        // Keep the previous canvas frame visible if a draw is temporarily unavailable.
      }
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      charsIn(aBlock, false);
      charsIn(bBlock, false);
    };
  }, [clip, debug]);

  return (
    <section id="hero" className="hero" ref={sectionRef}>
      <div className="stick">
        <div className="media">
          <img ref={plateRef} src={H(IMG.plate, 2560)} alt="Cliff House construction sketch" />
          <canvas ref={canvasRef} id="heroCv" />
          <video ref={videoRef} muted playsInline preload="auto" aria-hidden="true" />
          <canvas ref={cellsRef} id="cells" />
        </div>
        <div className="scrimL" ref={scrimRef} />
        <div className="scrim" />
        <div className="copy copyA" ref={copyARef}>
          <p className="fadeup">Custom homes, built for coastal living. Timeless design, natural materials, and a commitment to lasting quality.</p>
          <h1>
            <span className="l l1"><Chars text="Walls of stone" /></span>
            <span className="l l2"><Chars text="and open sea —" /></span>
          </h1>
        </div>
        <div className="copy copyB" ref={copyBRef}>
          <p className="fadeup">From first survey to final handover, one team builds your home on the cliff edge and stands behind it for decades.</p>
          <h2>
            <span className="l l1"><Chars text="— and a home" /></span>
            <span className="l l2"><Chars text="that's built to stay." /></span>
          </h2>
          <div className="cta fadeup">
            <a className="btnInk" href="/quote">Request a quote</a>
            <a className="linkGrey" href="/projects">See our work</a>
          </div>
        </div>
        {debug && metrics && (
          <output className="heroDebug">
            heroP {metrics.heroP.toFixed(3)} · tTarget {metrics.target.toFixed(2)} · tShow {metrics.tShow.toFixed(2)}<br />
            avail {metrics.avail} · done {String(metrics.done)} · cache {metrics.cache}<br />
            {metrics.path} · {metrics.fps.toFixed(0)} fps
          </output>
        )}
      </div>
      <LoadReveal plateRef={plateRef} canvasRef={cellsRef} onDone={onIntroDone} />
    </section>
  );
}
