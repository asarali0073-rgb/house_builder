'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/Logo';

const links = [
  ['Process', '/process'],
  ['Services', '/services'],
  ['Projects', '/projects'],
  ['FAQ', '/faq'],
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="nav">
      <Link className="logo" href="/" aria-label="Saltline Builders home"><Logo /></Link>
      <span className="navRule" aria-hidden="true" />
      {links.map(([label, href]) => (
        <Link key={href} href={href} style={{ opacity: pathname === href ? 1 : undefined }}>
          {label}
        </Link>
      ))}
      <Link className="quote" href="/quote" style={{ opacity: pathname === '/quote' ? 1 : undefined }}>
        Get a quote
      </Link>
    </nav>
  );
}
