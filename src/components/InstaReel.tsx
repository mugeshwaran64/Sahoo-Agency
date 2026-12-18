import type { InstaPost, Settings } from '@/lib/types';
import { Icon } from './Chrome';
import { pick, type Edits } from '@/lib/content-edit';

/** Instagram posts (managed in /admin/instagram) as a smooth, auto-gliding row. Hidden when there are no posts. */
export default function InstaReel({ posts, s, e }: { posts: InstaPost[]; s: Settings; e?: Edits }) {
  if (!posts.length) return null;
  const handle = s.instagram?.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  const loop = posts.length >= 4; // duplicate the list so the glide can wrap seamlessly
  const items = loop ? [...posts, ...posts] : posts;
  return (
    <section className="ig wrap sec" aria-labelledby="ig-title">
      <div className="ig-head">
        <h2 id="ig-title" className="h2 rv">{pick(e, 'ig.h.a', 'Inside the ')}<em>{pick(e, 'ig.h.b', 'studio.')}</em></h2>
        <div className="ig-acts">
          <button type="button" className="ig-arw" data-dir="-1" aria-label="Previous posts">‹</button>
          <button type="button" className="ig-arw" data-dir="1" aria-label="Next posts">›</button>
          {s.instagram && (
            <a className="ig-follow" href={s.instagram} target="_blank" rel="noopener me">
              {Icon.instagram}<span>{handle ? `@${handle}` : 'Follow us'}</span>
            </a>
          )}
        </div>
      </div>
      <div className="ig-row" id="igRow" data-loop={loop ? '1' : '0'}>
        {items.map((p, i) => (
          <a key={`${p.id}-${i}`} className="ig-card" href={p.link} target="_blank" rel="noopener" aria-hidden={i >= posts.length ? true : undefined} tabIndex={i >= posts.length ? -1 : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image_url} alt={p.caption || 'Instagram post'} loading="lazy" decoding="async" width={480} height={600} />
            <span className="ig-ic" aria-hidden="true">{Icon.instagram}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
