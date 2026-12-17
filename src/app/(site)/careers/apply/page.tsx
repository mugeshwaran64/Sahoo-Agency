import '@/styles/site.css';
import '@/styles/careers.css';
import '../apply.css';
import SitePage from '@/components/SitePage';
import ApplyForm from '@/components/ApplyForm';
import { pageMetadata } from '@/lib/seo';

export const generateMetadata = () => pageMetadata('/careers/apply', {
  title: 'Send Your Work | Careers at SAHOO Ventures',
  description: 'No open role that fits? Send your portfolio and we will reach out when there is a fit.',
});

export default function GeneralApply() {
  const top = `<section class="wrap ph"><a class="ap-back" href="/careers">&larr; All roles</a><span class="life">Open application</span><h1>Show us what you&rsquo;ve <em>built.</em></h1></section>`;
  return (
    <SitePage active="/careers" html={top}>
      <section className="wrap ap-wrap"><ApplyForm /></section>
    </SitePage>
  );
}
