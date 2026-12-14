import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Work from '@/components/Work';
import Contact from '@/components/Contact';
import { Marquee, Studio, Services, Founder, Stats, Process, Journal, Footer } from '@/components/Sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Studio />
        <Services />
        <Work />
        <Founder />
        <Stats />
        <Process />
        <Journal />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
