import '@/styles/site.css';
import '@/styles/careers.css';
import page from '@/content/page-careers';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getJobs, getSettings } from '@/lib/data';
import { fill, jobRows } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/careers', pageSeo('/careers'));

export default async function CareersPage() {
  const [s, jobs, e] = await Promise.all([getSettings(), getJobs(), getEdits('/careers')]);
  const html = fill(applyEdits(page.main, e), s, { jobs: jobRows(jobs) });
  const ld = jobs.map((j) => ({
    '@context': 'https://schema.org', '@type': 'JobPosting', title: j.title, description: j.description,
    employmentType: /freelance/i.test(j.type) ? 'CONTRACTOR' : 'FULL_TIME', jobLocationType: 'TELECOMMUTE',
    applicantLocationRequirements: { '@type': 'Country', name: 'India' },
    hiringOrganization: { '@type': 'Organization', name: s.brand_name, sameAs: s.site_url },
    datePosted: new Date().toISOString().slice(0, 10), url: `${s.site_url}/careers/${j.slug}`,
  }));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SitePage active="/careers" html={html} />
    </>
  );
}
