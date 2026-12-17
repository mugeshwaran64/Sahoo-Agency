import { requireAdmin } from '@/lib/admin-auth';
import { seedSettings } from '@/lib/seed';
import FieldInput from '@/components/admin/FieldInput';
import type { Field } from '@/lib/admin-config';
import { saveSettings, saveInstagramToken, disconnectInstagram } from '../../actions';

const GROUPS: { h: string; fields: Field[] }[] = [
  { h: 'Brand', fields: [
    { name: 'brand_name', label: 'Brand name', type: 'text', required: true },
    { name: 'tagline', label: 'Tagline', type: 'text' },
    { name: 'logo_url', label: 'Logo (header)', type: 'image', help: 'PNG/SVG, transparent background. Leave empty to use the built-in SAH∞ logo.' },
    { name: 'favicon_url', label: 'Favicon / app icon', type: 'image', help: 'Square, at least 512×512.' },
  ] },
  { h: 'Contact', fields: [
    { name: 'whatsapp', label: 'WhatsApp number', type: 'text', required: true, help: 'With country code, digits only, e.g. 918123192020' },
    { name: 'email', label: 'Email', type: 'text', required: true },
    { name: 'address', label: 'Address', type: 'text', wide: true },
  ] },
  { h: 'SEO defaults', fields: [
    { name: 'site_url', label: 'Website URL', type: 'url', required: true, help: 'Your live domain, e.g. https://www.sahooventures.com' },
    { name: 'default_title', label: 'Default title (50–60 chars)', type: 'text', wide: true },
    { name: 'default_description', label: 'Default meta description (140–160 chars)', type: 'textarea', wide: true },
    { name: 'og_image', label: 'Default share image (1200×630)', type: 'image' },
  ] },
  { h: 'Google & Meta', fields: [
    { name: 'gsc_verification', label: 'Google Search Console code', type: 'text', help: 'Only the content="…" value of the HTML tag method' },
    { name: 'ga_id', label: 'Google Analytics 4 ID', type: 'text', help: 'G-XXXXXXXXXX' },
    { name: 'gtm_id', label: 'Google Tag Manager ID (optional)', type: 'text', help: 'GTM-XXXXXXX' },
    { name: 'meta_pixel_id', label: 'Meta Pixel ID', type: 'text', help: 'Numbers only. Tracks PageView + Lead events.' },
  ] },
  { h: 'Social links', fields: [
    { name: 'instagram', label: 'Instagram URL', type: 'url' },
    { name: 'linkedin', label: 'LinkedIn URL', type: 'url' },
    { name: 'behance', label: 'Behance URL', type: 'url' },
    { name: 'facebook', label: 'Facebook URL', type: 'url' },
    { name: 'youtube', label: 'YouTube URL', type: 'url' },
  ] },
];

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; ig?: string }> }) {
  const { saved, ig } = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const { data: igRow } = await db.from('integrations').select('username, refreshed_at').eq('key', 'instagram').maybeSingle();
  const s = { ...seedSettings, ...(data?.data || {}) } as Record<string, any>;
  return (
    <>
      <div className="ad-top"><div><h1>Brand &amp; contact</h1><p>Logo, contact details, SEO defaults and tracking for the whole website.</p></div></div>
      {saved && <div className="flash">Saved. The whole website now uses these settings.</div>}
      <form className="card frm" action={saveSettings}>
        {GROUPS.map((g) => [<div className="sec-h" key={g.h}>{g.h}</div>, ...g.fields.map((f) => <FieldInput key={f.name} f={f} value={s[f.name]} />)])}
        <div className="frm-foot"><span className="counter">Tracking IDs are checked for the right format before they go live.</span><button className="btn red">Save settings</button></div>
      </form>

      <div className="card frm" id="instagram" style={{ marginTop: 18 }}>
        <div className="sec-h">Instagram auto-feed</div>
        {ig === 'ok' && <div className="flash">Instagram connected. Your latest posts now show on the About page.</div>}
        {ig === 'off' && <div className="flash">Instagram disconnected.</div>}
        {ig === 'bad' && <div className="flash" style={{ background: '#FDECEC', color: '#8A0B12' }}>That token didn&rsquo;t work. Copy the full long-lived access token and try again.</div>}
        <p className="counter" style={{ marginBottom: 12 }}>
          {igRow?.username
            ? <>Connected as <b>@{igRow.username}</b>{igRow.refreshed_at ? <> &middot; token renewed {new Date(igRow.refreshed_at).toLocaleDateString('en-IN')}</> : null}. New posts appear on the website within an hour, and the token renews itself.</>
            : <>Not connected. Until you connect, the About page uses posts added under <b>Instagram posts</b>.</>}
        </p>
        <form action={saveInstagramToken} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input name="ig_token" type="password" autoComplete="off" placeholder="Paste Instagram access token (starts with IG…)" required style={{ flex: '1 1 320px' }} />
          <button className="btn red">{igRow?.username ? 'Replace token' : 'Connect Instagram'}</button>
        </form>
        {igRow?.username && <form action={disconnectInstagram} style={{ marginTop: 10 }}><button className="btn">Disconnect</button></form>}
      </div>
    </>
  );
}
