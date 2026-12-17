import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import CategoryView from '@/components/CategoryView';
import { getProjects } from '@/lib/data';
import { bySlug, CATEGORIES } from '@/lib/categories';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = bySlug((await params).slug);
  if (!c) return {};
  return { title: `${c.label} — TheMineArch`, alternates: { canonical: `/services/${c.slug}` } };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = bySlug((await params).slug);
  if (!c) notFound();
  const projects = (await getProjects()).filter((p) => p.category === c.key);
  return (
    <>
      <Nav />
      <main>
        <CategoryView category={c.key} projects={projects} />
      </main>
      <Footer />
    </>
  );
}
