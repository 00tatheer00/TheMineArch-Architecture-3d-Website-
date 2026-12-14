import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Statement from '@/components/Statement';
import Work from '@/components/Work';
import Compare from '@/components/Compare';
import Disciplines from '@/components/Disciplines';
import Materials from '@/components/Materials';
import { Founder, Process } from '@/components/Studio';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Work />
        <Compare />
        <Disciplines />
        <Materials />
        <Founder />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
