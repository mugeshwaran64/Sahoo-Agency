export default function Setup() {
  return (
    <div className="auth">
      <div className="card auth-card setup" style={{ width: 'min(620px,100%)' }}>
        <div className="ad-brand" style={{ padding: 0 }}><i style={{ color: '#fff' }}>S</i><div><b>SAHOO Ventures</b><small style={{ color: 'var(--muted)' }}>Admin dashboard</small></div></div>
        <h1>Connect your database</h1>
        <p>The website already works with starter content. To use the dashboard, connect Supabase (free):</p>
        <ol>
          <li>Create a project at <b>supabase.com</b>.</li>
          <li>In <b>SQL Editor</b>, run <code>supabase/schema.sql</code>, then <code>supabase/seed.sql</code>.</li>
          <li>In <b>Authentication → Users</b>, add your admin user (email + password). Turn off public sign-ups.</li>
          <li>Run <code>insert into admins (email) values (&apos;you@yourmail.com&apos;);</code></li>
          <li>Copy <b>Project URL</b>, <b>anon key</b> and <b>service_role key</b> into <code>.env.local</code> (see <code>.env.example</code>), then restart.</li>
        </ol>
      </div>
    </div>
  );
}
