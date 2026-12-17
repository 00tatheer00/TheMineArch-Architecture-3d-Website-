import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import ProjectView from '@/components/ProjectView';
import { getProjects } from '@/lib/data';

export const revalidate = 300;
// Projects added later in the admin panel are rendered on first visit.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: `${p.title} — TheMineArch`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} — TheMineArch`, description: p.summary, images: [{ url: p.image }] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const project = projects[i];
  // "Next project" stays in the same category when there is another one
  const same = projects.filter((x) => x.category === project.category);
  const pool = same.length > 1 ? same : projects;
  const next = pool[(pool.indexOf(project) + 1) % pool.length];
  return (
    <>
      <Nav />
      <main>
        <ProjectView project={project} next={next} />
      </main>
      <Footer />
    </>
  );
}
