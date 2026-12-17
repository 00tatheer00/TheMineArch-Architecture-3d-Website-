import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Work from '@/components/Work';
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
        <Services />
        {cards.length > 0 && <Work projects={cards} />}
        <Founder />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
