'use client';

import { useEffect } from 'react';
import { clamp, easeIO, isMobile } from './heroMath';

export default function LoadReveal({ plateRef, canvasRef, onDone }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const plate = plateRef.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let delay;
    let failsafe;
    let started = false;
    let introDone = false;
    let startTime = 0;

    function draw(ms) {
      const gc = isMobile() ? 5 : 10;
      const stag = isMobile() ? 90 : 52;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#F4EDE4';
      for (let c = 0; c < gc; c++) {
        const p = easeIO(clamp((ms - c * stag) / 280));
        if (p < 1) {
          const x0 = Math.round(c * w / gc);
          const x1 = Math.round((c + 1) * w / gc);
          const y0 = Math.round(p * h);
          ctx.fillRect(x0, y0, x1 - x0, h - y0);
        }
      }
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      draw(startTime ? performance.now() - startTime : 0);
    }

    function tick(now) {
      const ms = now - startTime;
      const dur = ((isMobile() ? 5 : 10) - 1) * (isMobile() ? 90 : 52) + 280;
      draw(ms);
      if (ms >= dur - 250 && !introDone) {
        introDone = true;
        onDone();
      }
      if (ms >= dur + 100) canvas.style.display = 'none';
      else raf = requestAnimationFrame(tick);
    }

    function begin() {
      if (started) return;
      started = true;
      clearTimeout(failsafe);
      delay = setTimeout(() => {
        startTime = performance.now();
        raf = requestAnimationFrame(tick);
      }, 150);
    }

    canvas.style.display = '';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.display = 'none';
      onDone();
      return;
    }
    resize();
    plate.addEventListener('load', begin);
    failsafe = setTimeout(begin, 2500);
    if (plate.complete) begin();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(delay);
      clearTimeout(failsafe);
      plate.removeEventListener('load', begin);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, plateRef, onDone]);
  return null;
}
