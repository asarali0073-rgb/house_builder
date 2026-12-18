export default function Nav() {
  return (
    <nav className="nav">
      <svg
        width="26"
        height="14"
        viewBox="0 0 26 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0" />
      </svg>
      <a href="#process">Process</a>
      <a href="#proof">Services</a>
      <a href="#gallery">Projects</a>
      <a href="#band">FAQ</a>
      <a className="quote" href="#band">Get a quote</a>
    </nav>
  );
}
