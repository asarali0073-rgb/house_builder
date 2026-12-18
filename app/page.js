import Providers from '@/components/Providers';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Proof from '@/components/Proof';
import Gallery from '@/components/Gallery';
import Process from '@/components/Process';
import Band from '@/components/Band';

export default function Page() {
  return (
    <>
      <Providers />
      <Nav />
      <main>
        <Hero />
        <Proof />
        <Gallery />
        <Process />
        <Band />
      </main>
    </>
  );
}
