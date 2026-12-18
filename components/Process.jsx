'use client';
import { useEffect, useRef, useState } from 'react';
import { IMG, H, STAGES } from '@/lib/assets';
import SheetCell from './SheetCell';

export default function Process() {
  const refs = useRef([]);
  const [act, setAct] = useState(0);
  const [layers, setLayers] = useState([0]); // stage indexes currently painted
  const procSrc = H(IMG.process, 1600);

  // Find the stage nearest the reference line
  useEffect(() => {
    const update = () => {
      const mobile = innerWidth <= 820;
      const ref = mobile ? innerHeight * 0.7 : innerHeight / 2;
      let best = 0;
      let bd = Infinity;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - ref);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      setAct(best);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, []);

  // Push a new layer on change (wipe-in), then trim older layers
  useEffect(() => {
    setLayers((prev) => (prev[prev.length - 1] === act ? prev : [...prev, act]));
  }, [act]);

  useEffect(() => {
    if (layers.length < 2) return;
    const t = setTimeout(() => setLayers((prev) => prev.slice(-1)), 420);
    return () => clearTimeout(t);
  }, [layers]);

  const s = STAGES[act];

  return (
    <section id="process">
      <div className="procIntro">
        <h2 className="rv">
          <span className="ln"><span>A skeleton becomes a home,</span></span>
          <span className="ln dim">
            <span>
              one careful <em className="em-acc">stage at a time.</em>
            </span>
          </span>
        </h2>
        <p className="fadeup">
          We plan, build and finish in-house, so every stage is handed to the
          next by the same people who will hand you the keys.
        </p>
      </div>

      <div className="proc">
        <div>
          {STAGES.map((st, i) => (
            <div className="stage" key={st.b} ref={(el) => (refs.current[i] = el)}>
              <div className="badges fadeup">
                <span className="badge">{st.b}</span>
                <span className="eyebrow">{st.label}</span>
              </div>
              <h3 className="rv">
                <span className="ln"><span>{st.h[0]}</span></span>
                <span className="ln"><span>{st.h[1]}</span></span>
              </h3>
              <p className="fadeup">{st.p}</p>
              <ul className="fadeup">
                {st.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pcol">
          <div className="pcard">
            {layers.map((stageIdx, n) => {
              const isTop = n === layers.length - 1;
              return (
                <SheetCell
                  key={`${n}-${stageIdx}`}
                  className={`lay${isTop && layers.length > 1 ? ' wipe' : ''}`}
                  src={procSrc}
                  col={STAGES[stageIdx].cell[0]}
                  row={STAGES[stageIdx].cell[1]}
                />
              );
            })}
            <div className="cap">
              {s.cap[0]}
              <br />
              {s.cap[1]}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
