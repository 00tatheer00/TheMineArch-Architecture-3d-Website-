import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Intro from '@/components/Intro';
import Work from '@/components/Work';
import ProjectIndex from '@/components/ProjectIndex';
import Services from '@/components/Services';
import Founder from '@/components/Founder';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Intro />
        <Work />
        <ProjectIndex />
        <Services />
        <Founder />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
