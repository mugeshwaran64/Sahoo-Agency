import '@/styles/site.css';
import '@/styles/careers.css';
import page from '@/content/page-careers';
import SitePage from '@/components/SitePage';
import { getJobs, getSettings } from '@/lib/data';
import { fill, jobRows } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/careers', {
  title: 'Careers at SAHOO Ventures | Remote Shopify, React & Design Jobs',
  description: 'Join a small, remote-first studio building Shopify stores, apps and brands for clients in India and abroad. See open roles and apply online.',
});

export default async function CareersPage() {
  const [s, jobs] = await Promise.all([getSettings(), getJobs()]);
  const html = fill(page.main, s, { jobs: jobRows(jobs) });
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
