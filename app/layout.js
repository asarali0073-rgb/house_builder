import { Inter_Tight } from 'next/font/google';
import './globals.css';
import Nav from '@/components/layout/Nav';
import LenisProvider from '@/components/layout/LenisProvider';
import Reveal from '@/components/layout/Reveal';

const inter = Inter_Tight({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  title: 'Saltline Builders — Cliff House',
  description: 'Custom coastal homes, built to last.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Nav />
        <LenisProvider />
        <Reveal />
        {children}
      </body>
    </html>
  );
}
