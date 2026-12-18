import { requireAdmin } from '@/lib/admin-auth';
import { saveDomain } from '../../actions';
import DomainCheck from '@/components/admin/DomainCheck';

export default async function DomainPage({ searchParams }: { searchParams: Promise<{ saved?: string; v?: string; p?: string; e?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const s = (data?.data || {}) as Record<string, any>;
  const site: string = s.site_url || process.env.NEXT_PUBLIC_SITE_URL || '';
  const host = site.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const custom = !!host && !/\.vercel\.app$/.test(host);
  const auto = !!(process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID);

  return (
    <>
      <div className="ad-top"><div><h1>Domain</h1><p>Connect your own domain (like sahooventures.com) to this website.</p></div></div>
      {sp.saved && <div className="flash">Saved.{sp.v === 'added' ? ' The domain was added to Vercel automatically.' : sp.v === 'failed' ? ' Vercel did not accept it, add it by hand (step 2).' : ''}{sp.p ? ' Google, the sitemap and share links now use the new address.' : ''}</div>}
      {sp.e === 'bad' && <div className="flash bad">That doesn&rsquo;t look like a domain. Type it like: sahooventures.com</div>}

      <section className="card dm-now">
        <i className={custom ? 'on' : ''} />
        <div><small>Main address</small><b>{host || 'not set'}</b></div>
        <span className={`pill ${custom ? 'on' : ''}`}>{custom ? 'Custom domain' : 'Free Vercel address'}</span>
        <a className="btn ghost sm" href={site} target="_blank" rel="noopener">Open ↗</a>
      </section>

      <div className="dm-steps">
        <section className="card dm-step">
          <div className="dm-n">1</div>
          <div className="dm-c">
            <b>Buy a domain</b>
            <p>From GoDaddy, Hostinger, Namecheap or Cloudflare. A .com or .in with your brand name is best, e.g. <code>sahooventures.com</code>.</p>
          </div>
        </section>

        <section className="card dm-step">
          <div className="dm-n">2</div>
          <div className="dm-c">
            <b>Add the domain in Vercel</b>
            {auto
              ? <p>Automatic: saving in step 4 adds it to your Vercel project for you.</p>
              : <p>Vercel → project <code>sahoo-web</code> → Settings → Domains → Add → type your domain → choose &ldquo;Redirect to www&rdquo;. <a href="https://vercel.com/dashboard" target="_blank" rel="noopener">Open Vercel ↗</a></p>}
          </div>
        </section>

        <section className="card dm-step">
          <div className="dm-n">3</div>
          <div className="dm-c">
            <b>Add these 2 DNS records where you bought the domain</b>
            <p>In your domain provider&rsquo;s DNS settings. If Vercel shows a slightly different value, use Vercel&rsquo;s.</p>
            <DomainCheck initial={s.domain || ''} />
          </div>
        </section>

        <section className="card dm-step">
          <div className="dm-n">4</div>
          <div className="dm-c">
            <b>Make it your main address</b>
            <form action={saveDomain} className="dm-form">
              <label className="fld"><span>Your domain</span><input name="domain" defaultValue={s.domain || ''} placeholder="sahooventures.com" required spellCheck={false} /></label>
              <label className="chk"><input type="checkbox" name="www" defaultChecked={s.domain_www ?? true} /> Use www.{s.domain || 'yourdomain.com'} as the main address (recommended)</label>
              <label className="chk"><input type="checkbox" name="primary" defaultChecked={!!s.domain} /> Switch Google, sitemap, share links and canonical URLs to this domain</label>
              <div><button className="btn red">Save domain</button></div>
              <small className="muted">Only tick the switch once step 3 shows &ldquo;Connected&rdquo;. HTTPS (the lock) is set up by Vercel automatically, for free.</small>
            </form>
          </div>
        </section>

        <section className="card dm-step">
          <div className="dm-n">5</div>
          <div className="dm-c">
            <b>After switching</b>
            <ul className="todo">
              <li>Supabase → Authentication → URL Configuration → set Site URL to your new domain.<small>Keeps admin login emails pointing to the right place.</small></li>
              <li>Google Search Console → add the new domain and submit <code>/sitemap.xml</code> again.<small>The old vercel.app link keeps working; canonical tags tell Google the new one is the main address.</small></li>
              <li>Update the link in your Instagram bio, Google Business Profile and WhatsApp Business.</li>
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
