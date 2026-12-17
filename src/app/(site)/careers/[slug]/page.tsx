import '@/styles/site.css';
import '@/styles/careers.css';
import '../apply.css';
import { notFound } from 'next/navigation';
import SitePage from '@/components/SitePage';
import ApplyForm from '@/components/ApplyForm';
import { getJob, getJobs } from '@/lib/data';
import { esc } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getJobs()).map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const j = await getJob(slug);
  return pageMetadata(`/careers/${slug}`, {
    title: j ? `${j.title} Job, ${j.location} | SAHOO Ventures` : 'Careers | SAHOO Ventures',
    description: j ? `${j.summary}. ${j.type}. Apply online to join SAHOO Ventures.` : 'Careers at SAHOO Ventures',
  });
}

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const j = await getJob(slug);
  if (!j) notFound();
  const top = `<section class="wrap ph"><a class="ap-back" href="/careers">&larr; All roles</a><span class="life">${esc(j.type)} &middot; ${esc(j.location)}</span><h1>${esc(j.title)}</h1></section>
<section class="wrap sec"><div class="ap-desc">${esc(j.description).replace(/\n/g, '<br>')}</div><h2 class="h2" style="margin-top:48px">Apply for this <em>role.</em></h2></section>`;
  return (
    <SitePage active="/careers" html={top}>
      <section className="wrap ap-wrap"><ApplyForm jobId={j.id} jobTitle={j.title} /></section>
    </SitePage>
  );
}
