import '@/styles/site.css';
import '../legal.css';
import Legal from '@/components/Legal';
import { getSettings } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 3600;

export const generateMetadata = () => pageMetadata('/privacy', {
  title: 'Privacy Policy | SAHOO Ventures',
  description: 'How SAHOO Ventures collects, uses and protects the details you share through our website, contact form and job applications.',
});

export default async function Privacy() {
  const s = await getSettings();
  return (
    <Legal title="Privacy" accent="policy." updated="18 December 2026">
      <h2>Who we are</h2>
      <p>{s.brand_name} is a design and development studio based in Bengaluru, India. This policy explains what we collect when you use this website and what we do with it.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Contact form:</b> your name, phone number, email, the service you need and your message.</li>
        <li><b>Job applications:</b> your name, email, phone, portfolio link, resume and anything you choose to tell us.</li>
        <li><b>Usage data:</b> pages visited, device and browser type, and how you arrived, collected through Google Analytics and the Meta Pixel when they are enabled.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To reply to your enquiry and send you a proposal.</li>
        <li>To review job applications and contact candidates.</li>
        <li>To understand which pages help visitors, and to measure our ads.</li>
      </ul>
      <p>We do not sell your personal data. We do not send marketing messages unless you ask us to.</p>

      <h2>Cookies and tracking</h2>
      <p>We use cookies from Google Analytics, Google Tag Manager and Meta to measure visits and ad results. You can block or delete cookies in your browser settings at any time; the website will still work.</p>

      <h2>Where your data is stored</h2>
      <p>Form entries and applications are stored securely with our hosting and database providers (Vercel and Supabase). Resumes are kept in private storage that only our team can open. When you message us on WhatsApp, WhatsApp&rsquo;s own privacy policy also applies.</p>

      <h2>How long we keep it</h2>
      <p>We keep enquiries for up to 3 years and job applications for up to 12 months, unless you ask us to delete them sooner.</p>

      <h2>Your rights</h2>
      <p>Under India&rsquo;s Digital Personal Data Protection Act, 2023, you can ask us to see, correct or delete the personal data we hold about you, or withdraw your consent. Email us and we will respond within 30 days.</p>

      <h2>Contact</h2>
      <p>Questions about this policy: <a href={`mailto:${s.email}`}>{s.email}</a>{s.address ? <>, {s.address}</> : null}.</p>
    </Legal>
  );
}
