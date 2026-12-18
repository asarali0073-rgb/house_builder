const STATS = [
  ['€24,000,000+', 'Value delivered'],
  ['140+', 'Homes completed'],
  ['22 yrs', 'On the coast'],
  ['98%', 'On-time handover'],
];

export default function Proof() {
  return (
    <section id="proof">
      <div className="proofTop">
        <h2 className="rv">
          <span className="ln"><span>Built, signed off,</span></span>
          <span className="ln dim">
            <span>
              and standing <em className="em-acc">today.</em>
            </span>
          </span>
        </h2>
        <p className="fadeup">
          A cross-section of recent work on the coast: private villas, terraced
          retreats and restorations. Every project is real, every figure is the
          contract value as signed.
        </p>
      </div>

      <div className="stats">
        {STATS.map(([v, l], i) => (
          <div
            className="fadeup"
            style={{ transitionDelay: `${i * 0.08 + 0.15}s` }}
            key={l}
          >
            <b>{v}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>

      <div className="serviceCards">
        {[
          ['Custom villas', 'Architecture, engineering and delivery for private coastal homes.'],
          ['Restorations', 'Sensitive renewal of existing stone, timber and historic structures.'],
          ['Turnkey build', 'One team from survey and permits through handover and aftercare.'],
        ].map(([title, text]) => (
          <article key={title} className="fadeup">
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
