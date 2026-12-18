'use client';
import { useEffect, useRef, useState } from 'react';

const CELL = 0.494;
const PITCH = 0.506;

// Crops one cell out of a 2x2 contact sheet so it fills any box size.
export default function SheetCell({ src, col, row, className = '', style }) {
  const ref = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      setBox({ w: e.contentRect.width, h: e.contentRect.height })
    );
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  let bg = { backgroundImage: `url(${src})`, backgroundSize: 'cover' };
  if (box.w) {
    const { w, h } = box;
    const S = Math.max(w, h) / CELL;
    bg = {
      backgroundImage: `url(${src})`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${S}px ${S}px`,
      backgroundPosition: `${-(col * PITCH * S) - (S * CELL - w) / 2}px ${-(row * PITCH * S) - (S * CELL - h) / 2}px`,
    };
  }

  return <div ref={ref} className={className} style={{ ...bg, ...style }} />;
}
