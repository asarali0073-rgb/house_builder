'use client';

export const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
export const easeIO = (value) => 0.5 - 0.5 * Math.cos(Math.PI * value);
export const smoothstep = (value) => value * value * (3 - 2 * value);
export const isMobile = () => window.innerWidth <= 820 || window.matchMedia('(orientation: portrait)').matches;

export function coverFit(width, height, sourceWidth, sourceHeight, anchor) {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale;
  const h = sourceHeight * scale;
  return [(width - w) * anchor, (height - h) * 0.5, w, h];
}
