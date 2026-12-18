import Logo from './Logo';

export default function Nav() {
  return (
    <nav className="nav">
      <Logo />
      <span className="navRule" aria-hidden="true" />
      <a href="#process">Process</a>
      <a href="#proof">Services</a>
      <a href="#gallery">Projects</a>
      <a href="#band">FAQ</a>
      <a className="quote" href="#band">Get a quote</a>
    </nav>
  );
}
