import '@/styles/site.css';
import '../legal.css';
import Legal from '@/components/Legal';
import { getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 3600;

export const generateMetadata = () => pageMetadata('/terms', {
  title: 'Terms of Service | SAHOO Ventures',
  description: 'The terms that apply when you use the SAHOO Ventures website or work with us on a Shopify, app, brand or marketing project.',
});

export default async function Terms() {
  const s = await getSettings();
  return (
    <Legal title="Terms of" accent="service." updated="18 December 2026">
      <h2>About these terms</h2>
      <p>These terms apply to this website and to projects you start with {s.brand_name}. Each project also gets a written proposal; where the proposal and these terms differ, the proposal wins.</p>

      <h2>Quotes and scope</h2>
      <p>Every project starts with a fixed price and timeline in writing. Work outside the agreed scope is quoted separately before we begin it.</p>

      <h2>Payments</h2>
      <p>Payment milestones are listed in your proposal. Work is scheduled once the first payment is received. Third-party costs such as Shopify plans, apps, themes, domains, hosting and ad spend are paid by you directly unless agreed otherwise.</p>

      <h2>Ownership</h2>
      <p>Once the project is paid in full, the designs, code and content we create for you belong to you. Accounts we set up are created in your name. We may show finished work in our portfolio unless you ask us not to.</p>

      <h2>Your part</h2>
      <p>You provide content, product details, logins and feedback on time, and confirm you have the rights to anything you send us. Delays in these can move the timeline.</p>

      <h2>Support after launch</h2>
      <p>Every project includes 30 days of free support for fixes to the work we delivered. New features and ongoing care are available as a separate plan.</p>

      <h2>Results</h2>
      <p>We build with speed, search and sales in mind, but we cannot guarantee specific rankings, ad results or revenue, as these depend on many factors outside our control.</p>

      <h2>Liability</h2>
      <p>Our total liability for any project is limited to the amount you paid us for that project. We are not responsible for outages or changes made by third-party platforms such as Shopify, WordPress, Meta or Google.</p>

      <h2>Law</h2>
      <p>These terms are governed by the laws of India. Any dispute will be handled by the courts in Bengaluru, Karnataka.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: <a href={`mailto:${s.email}`}>{s.email}</a>.</p>
    </Legal>
  );
}
