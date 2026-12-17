import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Intro from '@/components/Intro';
import Work from '@/components/Work';
import ProjectIndex from '@/components/ProjectIndex';
import Services from '@/components/Services';
import Founder from '@/components/Founder';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getHeroSlides, getProjects } from '@/lib/data';

// Static page, refreshed from Supabase at most every 5 minutes — and immediately when the admin saves.
export const revalidate = 300;

export default async function Home() {
  const [slides, projects] = await Promise.all([getHeroSlides(), getProjects()]);
  const featured = projects.filter((p) => p.featured);
  const cards = featured.length ? featured : projects.slice(0, 3);
  return (
    <>
      <Nav />
      <main>
        <Hero slides={slides} />
        <Intro />
        {cards.length > 0 && <Work projects={cards} />}
        {projects.length > 0 && <ProjectIndex projects={projects} />}
        <Services />
        <Founder />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
