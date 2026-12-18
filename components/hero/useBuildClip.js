'use client';

import { useEffect, useMemo, useRef } from 'react';
import { BUILD } from '@/lib/assets';
import { coverFit, isMobile } from './heroMath';

const COUNT = 250;

function newState() {
  return {
    slots: [], avail: 0, done: false, path: 'loading',
    cache: new Map(), pending: new Set(), inflight: 0,
    shown: [], want: [], warmed: new Set(), alive: true,
    encoded: 0, decodedCount: null
  };
}

export default function useBuildClip(canvasRef, videoRef) {
  const state = useRef(null);

  useEffect(() => {
    const s = newState();
    state.current = s;
    let decoder;
    const encoders = [];
    let nextEncoder = 0;
    const video = videoRef.current;

    function stopWorkers() {
      decoder?.terminate();
      decoder = null;
      encoders.splice(0).forEach((worker) => worker.terminate());
    }

    function fallback(reason) {
      if (!s.alive || s.path === 'fallback') return;
      stopWorkers();
      s.path = 'fallback';
      s.done = false;
      s.avail = 0;
      console.info('[hero] video fallback: ' + reason);
      video.src = BUILD;
      video.load();
    }

    function videoReady() {
      if (s.path === 'fallback') {
        s.avail = 99;
        s.done = true;
      }
    }

    function videoError() {
      s.done = true;
    }

    video.addEventListener('loadeddata', videoReady);
    video.addEventListener('error', videoError);

    function finish() {
      if (s.decodedCount !== null && s.encoded === s.decodedCount) {
        if (s.avail !== COUNT) {
          fallback('Decoded frames are incomplete');
          return;
        }
        s.done = true;
        stopWorkers();
      }
    }

    // Deferring startup lets Strict Mode discard its first effect without fetching twice.
    const start = setTimeout(() => {
      if (!s.alive) return;
      if (typeof Worker === 'undefined' || typeof VideoDecoder === 'undefined' ||
          typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
        fallback('WebCodecs or canvas support is unavailable');
        return;
      }
      try {
        decoder = new Worker('/workers/build-worker.js');
        decoder.onerror = (event) => {
          event.preventDefault();
          fallback(event.message || 'Decode worker failed');
        };
        for (let n = 0; n < 4; n++) {
          const encoder = new Worker('/workers/encode-worker.js');
          encoder.onerror = (event) => {
            event.preventDefault();
            fallback(event.message || 'Encode worker failed');
          };
          encoder.onmessage = ({ data }) => {
            if (!s.alive || s.path === 'fallback') return;
            if (data.err) return fallback(data.err);
            if (!s.slots[data.i]) {
              s.slots[data.i] = data.blob;
              s.encoded++;
              while (s.slots[s.avail]) s.avail++;
              if (s.avail > 4 && s.path === 'loading') {
                s.path = 'WebCodecs';
                console.info('[hero] WebCodecs path');
              }
            }
            decoder?.postMessage({ encoded: true });
            finish();
          };
          encoders.push(encoder);
        }
        decoder.onmessage = ({ data }) => {
          if (!s.alive || s.path === 'fallback') {
            data.bitmap?.close();
            return;
          }
          if (data.err) return fallback(data.err);
          if (data.bitmap) {
            const mobile = isMobile();
            try {
              encoders[nextEncoder++ % 4].postMessage({
                i: data.i, bitmap: data.bitmap,
                width: mobile ? 1280 : 1600, height: mobile ? 720 : 900
              }, [data.bitmap]);
            } catch (error) {
              data.bitmap.close();
              fallback(error.message);
            }
          }
          if (data.done) {
            s.decodedCount = data.count;
            finish();
          }
        };
        decoder.postMessage({ url: BUILD });
      } catch (error) {
        fallback(error.message);
      }
    }, 0);

    return () => {
      s.alive = false;
      clearTimeout(start);
      stopWorkers();
      video.removeEventListener('loadeddata', videoReady);
      video.removeEventListener('error', videoError);
      if (video.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
      s.cache.forEach((bitmap) => bitmap.close());
      s.cache.clear();
      s.slots.length = 0;
    };
  }, [videoRef]);

  return useMemo(() => {
    function pump(s) {
      if (!s.alive) return;
      const list = s.want.slice();
      if (s.avail >= 60) {
        for (let i = 0; i < 60; i++) {
          if (s.cache.has(i) || s.pending.has(i)) s.warmed.add(i);
          if (!s.warmed.has(i)) list.push(i);
        }
      }
      for (const i of list) {
        if (s.inflight >= 6) break;
        if (!s.slots[i] || s.cache.has(i) || s.pending.has(i)) continue;
        s.pending.add(i);
        if (s.avail >= 60 && i < 60) s.warmed.add(i);
        s.inflight++;
        createImageBitmap(s.slots[i]).then((bitmap) => {
          if (!s.alive) {
            bitmap.close();
            return;
          }
          s.cache.set(i, bitmap);
          const limit = isMobile() ? 48 : 96;
          while (s.cache.size > limit) {
            const oldest = [...s.cache.keys()].find((key) => !s.shown.includes(key));
            if (oldest === undefined) break;
            s.cache.get(oldest).close();
            s.cache.delete(oldest);
          }
        }).catch(() => {
          // A failed bitmap can be retried when it is requested again.
        }).finally(() => {
          s.pending.delete(i);
          s.inflight--;
        });
      }
    }

    function requestWantList(shownTime, target) {
      const s = state.current;
      if (!s || s.path === 'fallback') return;
      const shown = Math.floor(shownTime * 25);
      const goal = Math.floor(target * 25);
      const ahead = isMobile() ? 16 : 30;
      const list = [shown, shown + 1];
      const direction = goal >= shown ? 1 : -1;
      for (let i = 1; i <= Math.abs(goal - shown); i++) list.push(shown + i * direction);
      for (let i = 1; i <= ahead; i++) list.push(goal + i);
      for (let i = 1; i <= 3; i++) list.push(shown - i);
      s.want = [...new Set(list.filter((i) => i >= 0 && i < COUNT))];
      pump(s);
    }

    function drawFrame(time, anchor) {
      const s = state.current;
      const canvas = canvasRef.current;
      if (!s || !canvas) return false;
      const video = videoRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const f = time * 25;
      const i = Math.floor(f);
      let first;
      let second;
      let seekTo = null;
      if (s.path === 'fallback') {
        if (video.readyState < 2) return false;
        if (video.seeking) return false;
        if (Math.abs(video.currentTime - time) > 0.02) {
          seekTo = Math.min(time, Number.isFinite(video.duration) ? video.duration : time);
        }
        first = video;
      } else {
        first = s.cache.get(i);
        second = s.cache.get(i + 1);
        if (!first) return false;
        // Touch the displayed frames in the LRU.
        for (const key of [i, i + 1]) {
          if (s.cache.has(key)) {
            const bitmap = s.cache.get(key);
            s.cache.delete(key);
            s.cache.set(key, bitmap);
          }
        }
      }
      const ctx = canvas.getContext('2d', { alpha: false });
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const rect = coverFit(width, height, first.width || video.videoWidth,
        first.height || video.videoHeight, anchor);
      ctx.drawImage(first, ...rect);
      if (second && f - i > 0) {
        ctx.globalAlpha = f - i;
        ctx.drawImage(second, ...rect);
        ctx.globalAlpha = 1;
      }
      if (seekTo !== null) video.currentTime = seekTo;
      s.shown = second ? [i, i + 1] : [i];
      return s.path === 'fallback' || !!second || f === i || i === COUNT - 1;
    }

    return {
      requestWantList, drawFrame,
      getStats: () => {
        const s = state.current;
        return s ? { avail: s.avail, done: s.done, cache: s.cache.size, path: s.path } :
          { avail: 0, done: false, cache: 0, path: 'loading' };
      }
    };
  }, [canvasRef, videoRef]);
}
