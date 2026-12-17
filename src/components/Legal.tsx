import SitePage from './SitePage';

/** Simple long-form page used by /privacy and /terms. */
export default function Legal({ title, accent, updated, children }: { title: string; accent: string; updated: string; children: React.ReactNode }) {
  return (
    <SitePage>
      <article className="legal">
        <h1>{title} <em>{accent}</em></h1>
        <p className="legal-date">Last updated: {updated}</p>
        <div className="legal-body">{children}</div>
      </article>
    </SitePage>
  );
}
